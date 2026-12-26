import { useSyncExternalStore } from 'react';
import { getState, subscribe } from '../lib/player.js';

// Pass a selector to re-render only when that part of the player changes.
export const usePlayer = (select = (state) => state) => useSyncExternalStore(subscribe, () => select(getState()));
