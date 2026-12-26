import { fold } from './common.js';
import { fmt, savedPosition } from './player.js';

export const UNKNOWN_ARTIST = 'Unknown artist';
export const artistOf = (track) => track.artist || UNKNOWN_ARTIST;

export const trackHref = (track) => `#/track/${encodeURIComponent(track.id)}`;
export const editHref = (track) => `#/edit/${encodeURIComponent(track.id)}`;
export const artistHref = (name) => `#/artist/${encodeURIComponent(name)}`;

export const countLabel = (n) => (n === 1 ? '1 audio' : `${n} audios`);

export const trackInfo = (track) => [
  new Date(track.added).toLocaleDateString(),
  track.size ? `${(track.size / 1048576).toFixed(1)} MB` : '',
  savedPosition(track.id) ? `resume at ${fmt(savedPosition(track.id))}` : '',
].filter(Boolean).join(' · ');

const byName = (a, b) => a.localeCompare(b);
export const allTags = (tracks) => [...new Set(tracks.flatMap((t) => t.tags))].sort(byName);
export const allArtists = (tracks) => [...new Set(tracks.map((t) => t.artist).filter(Boolean))].sort(byName);

const byTitle = (a, b) => byName(a.title, b.title);
const SORTS = {
  newest: ['Newest', (a, b) => b.added.localeCompare(a.added)],
  oldest: ['Oldest', (a, b) => a.added.localeCompare(b.added)],
  title: ['Title A–Z', byTitle],
  // Audio without an artist goes last.
  artist: ['Artist A–Z', (a, b) => !a.artist - !b.artist || byName(artistOf(a), artistOf(b)) || byTitle(a, b)],
};
export const SORT_OPTIONS = Object.entries(SORTS).map(([id, [label]]) => [id, label]);

export function findTracks(tracks, { query, tag, sort }) {
  const wanted = fold(query);
  return tracks
    .filter((t) => (!tag || t.tags.includes(tag)) &&
      fold([t.title, t.artist || '', t.description, ...t.tags].join(' ')).includes(wanted))
    .sort(SORTS[sort][1]);
}
