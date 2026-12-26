// Everything that talks to Supabase: login, the list of audio, and the files. Also used by scripts/upload.js.
import { createClient, isAuthRetryableFetchError } from '@supabase/supabase-js';
import { Upload } from 'tus-js-client';
import { slugify, parseTags, formatName, retry } from './common.js';

export const MAX = 50 * 1024 * 1024; // the free plan's limit per file
export const TYPES = { m4a: 'audio/mp4', mp3: 'audio/mpeg', ogg: 'audio/ogg', opus: 'audio/ogg', wav: 'audio/wav' };
const LINK_SECONDS = 7 * 24 * 3600;

let client;
let email;
let project;
// Calling it again starts afresh. The old client would repeat a failed login refresh for a minute.
export function connect(config) {
  client?.auth.dispose();
  project = config.supabase;
  email = project.email;
  client = createClient(project.url, project.key);
}

// Supabase returns errors instead of throwing them.
const unwrap = ({ data, error }) => {
  if (error) throw error;
  return data;
};
const table = () => client.from('tracks');
const files = () => client.storage.from('audio');

// Throws when the server cannot be reached, because that says nothing about the login.
export async function isLoggedIn() {
  const { data, error } = await client.auth.getSession();
  if (isAuthRetryableFetchError(error)) throw error;
  return Boolean(data.session);
}
export const logout = () => client.auth.signOut({ scope: 'local' });
export async function login(password) {
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error?.code === 'invalid_credentials') throw new Error('Wrong password.');
  if (error) throw error;
}

// The files are private, so each audio needs a temporary link to play. Getting them all up front
// lets a tap start playing at once, which phones require.
async function withLinks(rows) {
  if (!rows.length) return [];
  const links = unwrap(await files().createSignedUrls(rows.map((t) => t.file), LINK_SECONDS));
  return rows.map((t, i) => ({ ...t, added: new Date(t.added).toISOString(), url: links[i].signedUrl }));
}

export const listTracks = async () => withLinks(unwrap(await table().select().order('added', { ascending: false })));

export async function saveTrack(id, { title, artist, tags, description }) {
  const rows = unwrap(await table().update({ title, artist, description, tags: parseTags(tags) }).eq('id', id).select());
  if (!rows.length) throw new Error('This audio is no longer in the library.');
  return (await withLinks(rows))[0];
}

// Changes many audios in one request, so either all of them change or none. An empty artist keeps each audio's own.
export async function saveTracks(ids, { artist, addTags, removeTags }) {
  const rows = unwrap(await table().select().in('id', ids));
  if (rows.length < ids.length) throw new Error('Some of these are no longer in the library. Reload and try again. Nothing was changed.');
  return withLinks(unwrap(await table().upsert(rows.map((t) => ({
    ...t,
    artist: artist || t.artist,
    tags: [...new Set([...t.tags.filter((tag) => !removeTags.includes(tag)), ...parseTags(addTags)])],
  }))).select()));
}

// Sends a file in pieces. When the connection drops, it continues from the last finished piece.
const sendFile = (name, body, onProgress) => new Promise((resolve, reject) => {
  new Upload(body, {
    endpoint: `${project.url}/storage/v1/upload/resumable`,
    chunkSize: 6 * 1024 * 1024, // Supabase requires exactly this size
    retryDelays: [0, 2000, 5000, 10000, 20000, 30000],
    storeFingerprintForResuming: false,
    headers: { apikey: project.key, 'x-upsert': 'true' },
    // Browsers often leave out the type of an M4A file, and iPhones need it to play the file.
    metadata: { bucketName: 'audio', objectName: name, contentType: TYPES[name.split('.').pop()] },
    // Asked for every piece, because a login token can expire during a long upload.
    onBeforeRequest: async (request) => {
      const { session } = unwrap(await client.auth.getSession());
      request.setHeader('Authorization', `Bearer ${session?.access_token}`);
    },
    onProgress: (sent, total) => onProgress?.(Math.floor((sent / total) * 100)),
    onSuccess: () => resolve(),
    onError: reject,
  }).start();
});

// True if an earlier try already sent the whole file. Supabase never shows half-sent files.
async function isStored({ file, size }) {
  const { data, error } = await files().info(file);
  if (error && !error.status) throw error; // no answer at all, so the connection dropped
  return data?.size === size;
}

// Stores the file first, so the list never shows audio without a file. Each step retries by itself,
// so a dropped connection after the file has arrived does not send it again.
// "upsert", here and in sendFile, lets an interrupted upload be repeated.
export async function addTrack(entry, body, onProgress, onRetry) {
  if (!(await retry(() => isStored(entry), onRetry))) {
    await retry(() => sendFile(entry.file, body, onProgress), onRetry);
  }
  const rows = await retry(async () => unwrap(await table().upsert(entry).select()), onRetry);
  return (await retry(() => withLinks(rows), onRetry))[0];
}

export async function upload({ file, title, artist, tags, description }, onProgress) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (!TYPES[ext]) throw new Error(`Use one of: ${Object.keys(TYPES).join(', ')}. Convert MP4 to M4A first.`);
  if (file.size > MAX) throw new Error('This file is over 50 MB. Upload it from your PC, which makes it smaller.');
  const name = formatName(title);
  const id = `${slugify(name.title)}-${Date.now().toString(36)}`;
  return addTrack({
    id, title: name.title, artist, description, tags: [...new Set([...name.tags, ...parseTags(tags)])],
    file: `${id}.${ext}`, added: new Date().toISOString(), size: file.size,
  }, file, onProgress);
}
