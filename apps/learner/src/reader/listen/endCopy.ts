/** Where Listen ended (R1-162): the note's end, with its summary, or today's limit, by the server's stop rule. */
export type ListenEnding = { kind: 'end'; minutes: number; right: number; checks: number } | { kind: 'limit'; section: boolean };

/** "11 minutes listened · 3 of 4 checks right" (the minutes are the device's own count, server plan v2 L8; review L1). */
export const endLine = (e: Extract<ListenEnding, { kind: 'end' }>): string => {
  const minutes = Math.max(1, e.minutes);
  return [`${minutes} minute${minutes === 1 ? '' : 's'} listened`, e.checks > 0 ? `${e.right} of ${e.checks} checks right` : null].filter(Boolean).join(' · ');
};

/**
 * Rx's line at the limit (board ListenCheckStates "Free reading used"). The board's section rule says "section"; the
 * server's default block rule stops at the end of the block being said, which Rx calls "this paragraph" (UX U7). Pure.
 */
export const limitLine = (section: boolean): string => `That’s today’s free reading. The voice stopped at the end of this ${section ? 'section' : 'paragraph'}.`;
