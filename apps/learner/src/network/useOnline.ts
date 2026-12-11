import { useEffect, useRef, useSyncExternalStore } from 'react';
import { cameBack } from './core';
import { network } from './status';

/** Whether the device can reach SkillRx now; re-renders on every change. */
export const useOnline = (): boolean => useSyncExternalStore(network.subscribe, network.online, network.online);

/** Runs `fn` when the device comes back online, while `active` (something failed for want of a network). */
export function useWhenBackOnline(fn: () => void, active: boolean) {
  const online = useOnline();
  const was = useRef(online);
  const latest = useRef(fn);
  latest.current = fn;
  useEffect(() => {
    if (cameBack(was.current, online) && active) latest.current();
    was.current = online;
  }, [online, active]);
}
