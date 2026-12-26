import { Button, buttonVariants } from '@heroui/react';
import { Pause, Play, Settings } from 'lucide-react';
import { usePlayer } from '../hooks/usePlayer.js';
import { load, toggle } from '../lib/player.js';
import { editHref, trackHref, trackInfo } from '../lib/tracks.js';
import Cover from './Cover.jsx';

// Three targets side by side: the cover plays, the text opens the audio, the gear edits it.
function TrackRow({ track, showArtist }) {
  const current = usePlayer((s) => s.track?.id === track.id);
  const playing = usePlayer((s) => s.playing && s.track?.id === track.id);
  return (
    <li className={current ? 'track-row track-row--current' : 'track-row'}>
      <Button className="track-row__play" aria-label={`${playing ? 'Pause' : 'Play'} ${track.title}`}
        onPress={() => (current ? toggle() : load(track))}>
        <Cover seed={track.id} playing={playing} />
        <span className="track-row__play-icon">
          {playing ? <Pause className="icon icon--solid" /> : <Play className="icon icon--solid" />}
        </span>
      </Button>
      <a href={trackHref(track)} className="track-row__link">
        <span className="track-row__title">{track.title}</span>
        <span className="track-row__info">
          {[showArtist && track.artist, trackInfo(track)].filter(Boolean).join(' · ')}
        </span>
      </a>
      <a href={editHref(track)} aria-label={`Edit ${track.title}`} title="Edit"
        className={`track-row__edit ${buttonVariants({ isIconOnly: true, variant: 'ghost' })}`}>
        <Settings className="icon" />
      </a>
    </li>
  );
}

// The whole row ticks the box.
function SelectRow({ track, checked, onToggle }) {
  return (
    <li>
      <label className="track-row track-row--select">
        <Cover seed={track.id} />
        <span className="track-row__text">
          <span className="track-row__title">{track.title}</span>
          <span className="track-row__info">{[track.artist, track.tags.join(', ')].filter(Boolean).join(' · ')}</span>
        </span>
        <input type="checkbox" className="track-row__checkbox" checked={checked} onChange={onToggle} />
      </label>
    </li>
  );
}

// selected: ids of the ticked audio, or null when not selecting.
export default function TrackList({ tracks, showArtist = true, selected = null, onSelect }) {
  const toggleId = (id) => onSelect(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  return (
    <ul className="track-list">
      {tracks.map((track) => (selected
        ? <SelectRow key={track.id} track={track} checked={selected.includes(track.id)} onToggle={() => toggleId(track.id)} />
        : <TrackRow key={track.id} track={track} showArtist={showArtist} />))}
    </ul>
  );
}
