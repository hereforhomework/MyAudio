import { Button, Slider, ToggleButton } from '@heroui/react';
import { Pause, Play, Repeat, RotateCcw, RotateCw } from 'lucide-react';
import { usePlayer } from '../hooks/usePlayer.js';
import { fmt, seekTo, setLoop, setSleep, setSpeed, skip, toggle } from '../lib/player.js';
import Picker from './Picker.jsx';

const SPEEDS = [0.75, 1, 1.25, 1.5, 2].map((v) => [String(v), `${v}×`]);
const SLEEPS = [['0', 'Sleep off'], ['15', '15 min'], ['30', '30 min'], ['45', '45 min'], ['60', '60 min'], ['end', 'End of audio']];

const Skip = ({ label, Icon, seconds }) => (
  <Button isIconOnly variant="ghost" className="skip" aria-label={label} onPress={() => skip(seconds)}>
    <Icon className="skip__icon" />
    <span className="skip__seconds">15</span>
  </Button>
);

export function Transport() {
  const playing = usePlayer((s) => s.playing);
  return (
    <div className="transport">
      <Skip label="Back 15 seconds" Icon={RotateCcw} seconds={-15} />
      <Button isIconOnly className="transport__play" aria-label={playing ? 'Pause' : 'Play'} onPress={toggle}>
        {playing ? <Pause className="icon icon--solid" /> : <Play className="icon icon--solid" />}
      </Button>
      <Skip label="Forward 15 seconds" Icon={RotateCw} seconds={15} />
    </div>
  );
}

export function SeekBar() {
  const { time, duration } = usePlayer();
  return (
    <div className="seek">
      <span className="seek__time">{fmt(time)}</span>
      <Slider aria-label="Seek" className="seek__slider" minValue={0} maxValue={duration || 1}
        value={Math.min(time, duration || 0)} onChange={seekTo}>
        <Slider.Track>
          <Slider.Fill />
          <Slider.Thumb />
        </Slider.Track>
      </Slider>
      <span className="seek__time seek__time--end">{fmt(duration)}</span>
    </div>
  );
}

export function PlayerOptions() {
  const { speed, sleep, loop } = usePlayer();
  return (
    <div className="player-options">
      <Picker label="Speed" className="player-options__speed" value={String(speed)}
        onChange={(value) => setSpeed(Number(value))} options={SPEEDS} />
      <Picker label="Sleep timer" className="player-options__sleep" value={sleep} onChange={setSleep} options={SLEEPS} />
      <ToggleButton isIconOnly aria-label="Loop" isSelected={loop} onChange={setLoop}><Repeat className="icon" /></ToggleButton>
    </div>
  );
}
