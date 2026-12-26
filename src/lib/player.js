const audio = document.getElementById('audio');
const SKIP = 15;
let track = null;
let wantedPosition = 0;
let sleepAt = 0;
let sleepTimer = 0;
let lastSave = 0;

let state = { track: null, playing: false, time: 0, duration: 0, speed: 1, sleep: 'end', loop: false, error: '' };
const listeners = new Set();
function update(patch) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}
export const getState = () => state;
export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const fmt = (s) => {
  if (!Number.isFinite(s)) return '0:00';
  s = Math.floor(s);
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, sec = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
};

export const savedPosition = (id) => Number(localStorage.getItem(`pos:${id}`)) || 0;
export const lastPlayedId = () => localStorage.getItem('last');

function save() {
  // Skip until the file has loaded, otherwise 0 would overwrite the saved position.
  if (!track || audio.readyState === 0) return;
  const t = audio.currentTime;
  if (t < 5 || audio.duration - t < 10) localStorage.removeItem(`pos:${track.id}`);
  else localStorage.setItem(`pos:${track.id}`, Math.floor(t));
}

export function load(next, { autoplay = true } = {}) {
  if (track?.id !== next.id) {
    save();
    track = next;
    localStorage.setItem('last', next.id);
    wantedPosition = savedPosition(next.id);
    audio.src = next.url;
    audio.playbackRate = audio.defaultPlaybackRate = state.speed;
    update({ track: next, time: wantedPosition, duration: 0, error: '' });
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: next.title, artist: next.artist || 'MyAudio' });
    }
  }
  if (autoplay) play();
}

const play = () => audio.play().catch(() => {});
export const toggle = () => (audio.paused ? play() : audio.pause());

export function seekTo(t) {
  if (audio.readyState === 0) wantedPosition = Math.max(0, t);
  else audio.currentTime = Math.min(Math.max(0, t), audio.duration || 0);
}
export const skip = (d) => seekTo(audio.currentTime + d);

export function stop() {
  save();
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  track = null;
  // Removes the lock screen and media key entry.
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = null;
  resetSleep();
  update({ track: null, playing: false, time: 0, duration: 0, error: '' });
}

function updatePosition() {
  if (!('mediaSession' in navigator) || !Number.isFinite(audio.duration)) return;
  navigator.mediaSession.setPositionState?.({
    duration: audio.duration,
    playbackRate: audio.playbackRate,
    position: Math.min(audio.currentTime, audio.duration),
  });
}

export function setSleep(value) {
  clearTimeout(sleepTimer);
  sleepAt = 0;
  const minutes = Number(value);
  if (minutes) {
    sleepAt = Date.now() + minutes * 60000;
    sleepTimer = setTimeout(checkSleep, minutes * 60000);
  }
  update({ sleep: value });
  // "End of audio" means do not loop.
  if (value === 'end') setLoop(false);
}

// Back to the default: "End of audio", or "Sleep off" while looping.
const resetSleep = () => setSleep(audio.loop ? '0' : 'end');

export function setLoop(loop) {
  audio.loop = loop;
  update({ loop });
  // Looping audio has no end to stop at.
  if (loop && state.sleep === 'end') setSleep('0');
}

export function setSpeed(speed) {
  audio.playbackRate = audio.defaultPlaybackRate = speed;
  update({ speed });
}

// Also called on timeupdate, because phones delay timers while the screen is locked.
function checkSleep() {
  if (!sleepAt || Date.now() < sleepAt) return;
  audio.pause();
  resetSleep();
}

audio.addEventListener('loadedmetadata', () => {
  update({ duration: audio.duration });
  if (wantedPosition && wantedPosition < audio.duration) audio.currentTime = wantedPosition;
  wantedPosition = 0;
  updatePosition();
});
audio.addEventListener('timeupdate', () => {
  update({ time: audio.currentTime });
  checkSleep();
  if (Date.now() - lastSave > 5000) {
    lastSave = Date.now();
    save();
  }
});
audio.addEventListener('play', () => { update({ playing: true }); });
audio.addEventListener('pause', () => { update({ playing: false }); save(); });
audio.addEventListener('seeked', () => { save(); updatePosition(); });
audio.addEventListener('ratechange', updatePosition);
audio.addEventListener('ended', () => {
  // With loop on, "ended" never fires.
  if (track) localStorage.removeItem(`pos:${track.id}`);
});
audio.addEventListener('error', () => {
  if (track) update({ error: 'Cannot play this file. Check your connection, then reload the page.' });
});

addEventListener('pagehide', save);

if ('mediaSession' in navigator) {
  const handlers = {
    play, pause: () => audio.pause(),
    seekbackward: (d) => skip(-(d.seekOffset || SKIP)),
    seekforward: (d) => skip(d.seekOffset || SKIP),
    seekto: (d) => seekTo(d.seekTime),
  };
  for (const [action, handler] of Object.entries(handlers)) {
    try { navigator.mediaSession.setActionHandler(action, handler); } catch { /* unsupported action */ }
  }
}
