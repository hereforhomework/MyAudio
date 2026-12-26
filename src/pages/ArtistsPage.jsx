import Cover from '../components/Cover.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { artistHref, artistOf, countLabel } from '../lib/tracks.js';

export default function ArtistsPage({ tracks }) {
  const counts = new Map();
  for (const track of tracks) counts.set(artistOf(track), (counts.get(artistOf(track)) || 0) + 1);
  const artists = [...counts].sort(([a], [b]) => a.localeCompare(b));

  return (
    <div className="page">
      <header className="page__header"><h1 className="page__title">Artists</h1></header>
      {artists.length > 0 ? (
        <ul className="artist-grid">
          {artists.map(([name, count]) => (
            <li key={name}>
              <a href={artistHref(name)} className="artist-card">
                <Cover seed={name} round className="artist-card__cover" />
                <span className="artist-card__name">{name}</span>
                <span className="artist-card__count">{countLabel(count)}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : <EmptyState>No artists yet.</EmptyState>}
    </div>
  );
}
