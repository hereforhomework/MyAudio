import Cover from '../components/Cover.jsx';
import EmptyState from '../components/EmptyState.jsx';
import TrackList from '../components/TrackList.jsx';
import { artistOf, countLabel } from '../lib/tracks.js';

export default function ArtistPage({ tracks, name }) {
  const own = tracks.filter((track) => artistOf(track) === name);
  return (
    <div className="page">
      <header className="artist-header">
        <Cover seed={name} round className="artist-header__cover" />
        <div>
          <h1 className="artist-header__name">{name}</h1>
          <p className="page__count">{countLabel(own.length)}</p>
        </div>
      </header>
      {own.length > 0 ? <TrackList tracks={own} showArtist={false} /> : <EmptyState>No audio for this artist.</EmptyState>}
    </div>
  );
}
