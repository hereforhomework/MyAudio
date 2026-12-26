import { Button } from '@heroui/react';
import { X } from 'lucide-react';
import { usePlayer } from '../hooks/usePlayer.js';
import { stop } from '../lib/player.js';
import { artistOf, trackHref } from '../lib/tracks.js';
import Cover from './Cover.jsx';
import { PlayerOptions, SeekBar, Transport } from './PlayerControls.jsx';
import StatusAlert from './StatusAlert.jsx';

// Phones show a mini player; tapping it opens the audio's page, which has every control.
export default function PlayerBar({ route }) {
  const { track, time, duration, error } = usePlayer();
  // That page already shows the full player.
  if (!track || (route.page === 'track' && route.id === track.id)) return null;
  return (
    <section className="player-bar" aria-label="Player">
      <progress className="player-bar__progress" aria-hidden="true" max={duration || 1} value={Math.min(time, duration || 0)} />
      <a href={trackHref(track)} className="player-bar__track">
        <Cover seed={track.id} className="player-bar__cover" />
        <span className="player-bar__text">
          <span className="player-bar__title">{track.title}</span>
          <span className="player-bar__artist">{artistOf(track)}</span>
        </span>
      </a>
      <div className="player-bar__center">
        <Transport />
        <SeekBar />
      </div>
      <PlayerOptions />
      <Button isIconOnly variant="ghost" aria-label="Close player" onPress={stop}><X className="icon" /></Button>
      {error && <StatusAlert tone="warning" text={error} />}
    </section>
  );
}
