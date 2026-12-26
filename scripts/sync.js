// Usage: npm run sync
// Makes tracks.json match the files in audio/. Other formats are converted to M4A using ffmpeg;
// the original files are moved to originals/. Then "npm run upload" puts new audio online.
import { readFile, writeFile, readdir, stat, rm, rename, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { slugify, formatName } from '../src/lib/common.js';

// Use the copy from "npm install"; fall back to one installed on the system.
const ffmpeg = await import('ffmpeg-static').then((m) => m.default, () => 'ffmpeg');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'audio');
const index = path.join(root, 'tracks.json');
const originals = path.join(root, 'originals');
const CONVERT = ['.mp3', '.mp4', '.ogg', '.opus', '.wav', '.aac', '.flac', '.webm', '.mkv'];
// Files that could not be converted stay in the library in their own format.
const AUDIO = ['.m4a', '.mp3', '.ogg', '.opus', '.wav'];

// A new PC has no tracks.json yet. Any other problem stops here, so saved details are never overwritten.
const old = JSON.parse(await readFile(index, 'utf8').catch((err) => {
  if (err.code === 'ENOENT') return '[]';
  throw err;
}));

// Converts everything else to M4A. AAC audio is copied unchanged; other formats are re-encoded.
for (const name of await readdir(dir)) {
  const ext = path.extname(name);
  if (!CONVERT.includes(ext.toLowerCase())) continue;
  const base = name.slice(0, -ext.length);
  const src = path.join(dir, name);
  const out = path.join(dir, `${base}.m4a`);
  const backup = path.join(originals, name);
  if (existsSync(out) || existsSync(backup)) {
    console.warn(`Skipped ${name}: a file with this name is already in audio/ or originals/.`);
    continue;
  }
  await mkdir(originals, { recursive: true });
  // Write outside audio/ first, so an interrupted run never leaves half a file in the library.
  const temp = path.join(originals, 'converting.tmp.m4a');
  const probe = spawnSync(ffmpeg, ['-hide_banner', '-i', src], { encoding: 'utf8' }).stderr || '';
  const audioLine = /Stream #.*Audio: (\w+).*/.exec(probe);
  const sourceRate = Number(/(\d+) kb\/s/.exec(audioLine?.[0] || '')?.[1]) || 128;
  // Never encode above the source bitrate, which only makes the file bigger.
  const attempts = [['-c:a', 'aac', '-b:a', `${Math.min(128, sourceRate)}k`]];
  if (audioLine?.[1] === 'aac') attempts.unshift(['-c:a', 'copy']);

  console.log(`Converting ${name}…`);
  let done = false;
  for (const codec of attempts) {
    const run = spawnSync(ffmpeg, ['-v', 'error', '-y', '-i', src, '-map', '0:a:0', '-vn', ...codec, '-movflags', '+faststart', temp], { stdio: 'inherit' });
    done = run.status === 0;
    if (done) break;
  }
  if (!done) {
    await rm(temp, { force: true });
    console.warn(`Could not convert ${name}. Left as it is.`);
    continue;
  }
  await rename(temp, out);
  await rename(src, backup);
  // Keep the title, artist and tags of audio that is already in the library.
  const entry = old.find((t) => t.file === `audio/${name}`);
  if (entry) entry.file = `audio/${base}.m4a`;
}

const tracks = [];
for (let name of await readdir(dir)) {
  const ext = path.extname(name).toLowerCase();
  if (!AUDIO.includes(ext)) continue;
  let entry = old.find((t) => t.file === `audio/${name}`);
  if (!entry) {
    // A renamed file has the exact size of an entry whose own file is gone. Keep that entry's details.
    const bytes = (await stat(path.join(dir, name))).size;
    const moved = old.filter((t) => t.size === bytes && !existsSync(path.join(root, t.file)));
    if (moved.length === 1 && !tracks.some((t) => t.id === moved[0].id)) {
      entry = { ...moved[0], file: `audio/${name}` };
      console.log(`Renamed file: ${entry.title}`);
    }
  }
  if (!entry) {
    // "Artist - Title.m4a" fills in both fields.
    const parts = path.basename(name, path.extname(name)).split(' - ');
    const artist = parts.length > 1 ? parts.shift().replace(/[+_\s]+/g, ' ').trim() : '';
    const { title, tags } = formatName(parts.join(' - '));
    const id = `${slugify(title)}-${Date.now().toString(36)}${tracks.length}`;
    await rename(path.join(dir, name), path.join(dir, id + ext));
    name = id + ext;
    entry = { id, title, artist, description: '', tags, file: `audio/${name}`, added: new Date().toISOString() };
    console.log(`Added: ${title}`);
  }
  const { size } = await stat(path.join(dir, name));
  tracks.push({ ...entry, size });
}
for (const t of old) if (!tracks.some((n) => n.id === t.id)) console.log(`Removed: ${t.title}`);
tracks.sort((a, b) => b.added.localeCompare(a.added));
await writeFile(index, JSON.stringify(tracks, null, 2) + '\n');
console.log(`${tracks.length} track(s) in tracks.json`);
