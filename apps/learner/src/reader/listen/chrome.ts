import { space, touchTarget } from '@skillrx/tokens';

/**
 * Listen's floating chrome (review L9), one place for the sizes the tokens do not name: the player's play button
 * (a touch target and a gap: 56), its line (the reader bar's 3 high), and the float's shadow (as the reader's pill).
 */
export const LISTEN_CHROME = {
  play: touchTarget + space.md,
  line: { height: 3, borderRadius: 2 },
  shadow: { shadowOpacity: 1, shadowRadius: 20, shadowOffset: { width: 0, height: 6 }, elevation: 10 },
} as const;
