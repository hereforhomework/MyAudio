import { Button, Chip, buttonVariants } from '@heroui/react';
import { Pencil, Play } from 'lucide-react';
import Cover from '../components/Cover.jsx';
import { PlayerOptions, SeekBar, Transport } from '../components/PlayerControls.jsx';
import StatusAlert from '../components/StatusAlert.jsx';
import { usePlayer } from '../hooks/usePlayer.js';
import { fmt, load, savedPosition } from '../lib/player.js';
import { artistHref, artistOf, editHref, trackInfo } from '../lib/tracks.js';

export default function TrackPage({ track }) {
  const current = usePlayer((s) => s.track?.id === track.id);
  const playing = usePlayer((s) => s.playing) && current;
  const error = usePlayer((s) => s.error);
  const resume = savedPosition(track.id);

  return (
    <article className="track-page">
      <Cover seed={track.id} playing={playing} className="track-page__cover" />
      <div className="track-page__body">
        <h1 className="track-page__title">{track.title}</h1>
        <a href={artistHref(artistOf(track))} className="track-page__artist">{artistOf(track)}</a>
        {current ? (
          <div className="track-page__player">
            <SeekBar />
            <Transport />
            <PlayerOptions />
            <StatusAlert tone="warning" text={error} />
          </div>
        ) : (
          <Button size="lg" className="track-page__start" onPress={() => load(track)}>
            <Play className="icon icon--solid" />
            {resume ? `Resume from ${fmt(resume)}` : 'Play'}
          </Button>
        )}
        {track.description && <p className="track-page__description">{track.description}</p>}
        <footer className="track-page__footer">
          {track.tags.map((name) => <Chip key={name}>{name}</Chip>)}
          <span className="track-page__info">{trackInfo(track)}</span>
          <a href={editHref(track)} className={`track-page__edit ${buttonVariants({ variant: 'outline', size: 'sm' })}`}>
            <Pencil className="icon icon--small" />
            Edit
          </a>
        </footer>
      </div>
    </article>
  );
}
