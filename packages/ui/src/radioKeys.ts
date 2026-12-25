import { Platform } from 'react-native';
import { spaceKey } from './spaceKey';

interface KeyEvent {
  key: string;
  target?: unknown;
  currentTarget?: unknown;
  preventDefault: () => void;
}

const MOVES: Record<string, 'next' | 'back' | 'first' | 'last'> = { ArrowRight: 'next', ArrowDown: 'next', ArrowLeft: 'back', ArrowUp: 'back', Home: 'first', End: 'last' };

/** The radio a key moves to in a group of `count`, from `at`; null: not one of these keys. Past an end it goes round. */
export function radioMove(key: string, at: number, count: number): number | null {
  const move = MOVES[key];
  if (!move || at < 0 || count < 1) return null;
  if (move === 'first') return 0;
  if (move === 'last') return count - 1;
  return (at + (move === 'next' ? 1 : count - 1)) % count;
}

/**
 * A radio group on the web is one stop of the Tab key: `stop` is true on the one chosen (or the first, with none), and
 * the arrows, Home and End move between them. They only move: Enter or Space chooses, as each choice here asks the
 * server. Spread the result on the Pressable, inside a parent with the radiogroup role; nothing on the apps.
 */
export function radioKeys(onPress: () => void, stop: boolean): object {
  if (Platform.OS !== 'web') return {};
  const space = spaceKey(onPress) as { onKeyDown: (e: KeyEvent) => void };
  return {
    tabIndex: stop ? 0 : -1,
    onKeyDown: (e: KeyEvent) => {
      const here = e.currentTarget as HTMLElement | null;
      const all = here && e.target === here ? Array.from(here.closest('[role="radiogroup"]')?.querySelectorAll<HTMLElement>('[role="radio"]') ?? []) : [];
      const to = radioMove(e.key, here ? all.indexOf(here) : -1, all.length);
      if (to === null) return space.onKeyDown(e);
      e.preventDefault();
      all[to]?.focus();
    },
  };
}
