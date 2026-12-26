import { Button } from '@heroui/react';
import { Play } from 'lucide-react';
import { usePlayer } from '../hooks/usePlayer.js';
import { fmt, lastPlayedId, load, savedPosition } from '../lib/player.js';
import { artistOf, trackHref } from '../lib/tracks.js';
import Cover from './Cover.jsx';

// Shown until something is playing, if the last audio was stopped partway.
export default function ContinueCard({ tracks }) {
  const active = usePlayer((s) => Boolean(s.track));
  const track = tracks.find((t) => t.id === lastPlayedId());
  const position = track ? savedPosition(track.id) : 0;
  if (active || !position) return null;
  return (
    <section className="continue-card">
      <Cover seed={track.id} className="continue-card__cover" />
      <div className="continue-card__body">
        <h2 className="continue-card__heading">Continue listening</h2>
        <a href={trackHref(track)} className="continue-card__title">{track.title}</a>
        <p className="continue-card__artist">{artistOf(track)}</p>
        <Button className="continue-card__button" onPress={() => load(track)}>
          <Play className="icon icon--solid" />
          Resume from {fmt(position)}
        </Button>
      </div>
    </section>
  );
}
