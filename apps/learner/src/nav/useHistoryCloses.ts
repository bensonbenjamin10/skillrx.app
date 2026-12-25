import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

/** What is open over the page, the last opened on top: the browser's Back closes that one, and only that one. */
const open: Array<() => void> = [];
/** Steps back this file asked for itself (something closed another way): the browser's answer to them is swallowed. */
let own = 0;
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
        return;
      }
      const close = open.pop();
      if (!close) return;
      e.stopImmediatePropagation();
      close();
    },
    { capture: true },
  );
}

/**
 * On the web, something that fills the page without an address of its own (a picker's full list, Change my goal) closes
 * on the browser's Back, as it looks like it should. It adds one entry of the same address while it is open, and takes
 * it away again when it closes another way. The apps have Android's Back for this (`useBackCloses`).
 */
export function useHistoryCloses(on: boolean, close: () => void): void {
  const latest = useRef(close);
  latest.current = close;
  useEffect(() => {
    if (Platform.OS !== 'web' || !on) return;
    listen();
    const at = window.location.href;
    window.history.pushState(window.history.state, '', at);
    const mine = () => latest.current();
    open.push(mine);
    return () => {
      const i = open.indexOf(mine);
      if (i < 0) return; // Back closed it
      open.splice(i, 1);
      // Gone because the page itself changed: that page's entry is the newest, and stays.
      if (window.location.href !== at) return;
      own += 1;
      window.history.back();
    };
  }, [on]);
}
