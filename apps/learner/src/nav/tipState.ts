/**
 * When a tab's keys tip shows (board WebIslandKeys), pure. It shows after the mouse has rested on the tab for half a
 * second, and at once when the keyboard reaches it; it stays while the mouse is on the tab or the tip, or the keyboard
 * is on the tab, with no timer. A press or Esc hides it, and it stays away until the mouse and the keyboard have both
 * left: it never sits over the page the doctor just opened.
 */
export interface TipState {
  /** The mouse is on the tab or its tip. */
  over: boolean;
  /** The keyboard's focus is on the tab. */
  focused: boolean;
  /** The mouse has rested for the delay. */
  rested: boolean;
  /** Hidden by a press or Esc, until the mouse and the keyboard have left. */
  quiet: boolean;
}

export type TipEvent = 'enter' | 'rest' | 'leave' | 'focus' | 'blur' | 'press' | 'escape';

export const TIP_REST_MS = 500;
export const TIP_IDLE: TipState = { over: false, focused: false, rested: false, quiet: false };

export function tipStep(s: TipState, e: TipEvent): TipState {
  switch (e) {
    case 'enter':
      return { ...s, over: true };
    case 'rest':
      return s.over ? { ...s, rested: true } : s;
    case 'leave':
      return { ...s, over: false, rested: false, quiet: s.quiet && s.focused };
    case 'focus':
      return { ...s, focused: true };
    case 'blur':
      return { ...s, focused: false, quiet: s.quiet && s.over };
    case 'press':
    case 'escape':
      return s.over || s.focused ? { ...s, quiet: true } : s;
  }
}

export const tipShown = (s: TipState): boolean => !s.quiet && (s.focused || (s.over && s.rested));

/** The id of the words a screen reader hears after a tab's name ("G then P"): the tab's `aria-describedby`. */
export const tabKeysId = (tab: string): string => `tab-keys-${tab}`;
