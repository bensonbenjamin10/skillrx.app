import { useCallback, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

/** What is open over the page, the last opened on top: the browser's Back closes that one, and only that one. */
const open: Array<() => boolean | void> = [];
/** Steps back this file asked for itself (something closed another way): the browser's answer to them is swallowed. */
let own = 0;
/** What waits for the last of those steps: a change of page made sooner would be undone by it. */
let waiting: Array<() => void> = [];
let listening = false;

function listen() {
  if (listening) return;
  listening = true;
  // Before the router's own listener: a Back that closes something is not a change of page.
  window.addEventListener(
    'popstate',
    (e) => {
      if (own > 0) {
        own -= 1;
        e.stopImmediatePropagation();
        if (own === 0) {
          const next = waiting;
          waiting = [];
          next.forEach((run) => run());
        }
        return;
      }
      const close = open.pop();
      if (!close) return;
      e.stopImmediatePropagation();
      // Not closed (a save is under way): its entry goes back, or the next Back would leave the page under it.
      if (close() === false) {
        window.history.pushState(window.history.state, '', window.location.href);
        open.push(close);
      }
    },
    { capture: true },
  );
}

/**
 * On the web, something that fills the page without an address of its own (a picker's full list, Change my goal) closes
 * on the browser's Back, as it looks like it should. It adds one entry of the same address while it is open, and takes
 * it away again when it closes another way. The apps have Android's Back for this (`useBackCloses`).
 *
 * `close` returns false when it cannot close yet. The returned function names what to do once it has closed and its
 * entry is gone: anything that changes the page belongs there, since the step back would otherwise undo the new address.
 */
export function useHistoryCloses(on: boolean, close: () => boolean | void): (then: () => void) => void {
  const latest = useRef(close);
  latest.current = close;
  const after = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (!on) return;
    after.current = null;
    const finish = () => {
      const run = after.current;
      after.current = null;
      run?.();
    };
    if (Platform.OS !== 'web') return finish;
    listen();
    const at = window.location.href;
    window.history.pushState(window.history.state, '', at);
    const mine = () => latest.current();
    open.push(mine);
    return () => {
      const i = open.indexOf(mine);
      if (i < 0) return finish(); // Back closed it
      open.splice(i, 1);
      // Gone because the page itself changed: that page's entry is the newest, and stays.
      if (window.location.href !== at) return finish();
      own += 1;
      waiting.push(finish);
      window.history.back();
    };
  }, [on]);
  return useCallback((then) => void (after.current = then), []);
}
