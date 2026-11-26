import { useSyncExternalStore } from 'react';
import { openState, shopMinutesNow, type OpenState } from '../lib/time';

export interface OpenStatus {
  state: OpenState;
  isOpen: boolean;
  /** Minutes since midnight in Tashkent */
  minutes: number;
  /** false in the pre-rendered HTML / during hydration: the status is only known in the browser */
  ready: boolean;
}

const UNKNOWN = -1;

// Re-check every 30 s and when the tab becomes visible again.
const subscribe = (onChange: () => void) => {
  const id = window.setInterval(onChange, 30_000);
  const onVisible = () => {
    if (document.visibilityState === 'visible') onChange();
  };
  document.addEventListener('visibilitychange', onVisible);
  return () => {
    window.clearInterval(id);
    document.removeEventListener('visibilitychange', onVisible);
  };
};

/** Live open/closed status computed on the client in Asia/Tashkent time. */
export function useOpenStatus(): OpenStatus {
  // the snapshot is a number, so it only changes (and re-renders) once a minute
  const minutes = useSyncExternalStore(subscribe, shopMinutesNow, () => UNKNOWN);
  if (minutes === UNKNOWN) return { state: 'open', isOpen: true, minutes: 0, ready: false };
  const state = openState(minutes);
  return { state, isOpen: state === 'open', minutes, ready: true };
}
