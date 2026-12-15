import type { StopWord } from '../../meter/stopWord';

/** Where Listen ended (R1-162): the note's end, with its summary, or today's limit, by the server's stop rule. */
export type ListenEnding = { kind: 'end'; minutes: number; right: number; checks: number } | { kind: 'limit'; word: StopWord };

/** "11 minutes listened · 3 of 4 checks right" (the minutes are the device's own count, server plan v2 L8; review L1). */
export const endLine = (e: Extract<ListenEnding, { kind: 'end' }>): string => {
  const minutes = Math.max(1, e.minutes);
  return [`${minutes} minute${minutes === 1 ? '' : 's'} listened`, e.checks > 0 ? `${e.right} of ${e.checks} checks right` : null].filter(Boolean).join(' · ');
};

/**
 * Rx's line at the limit (board ListenCheckStates "Free reading used"): it names the block she heard last, "paragraph"
 * for prose, the block's own word otherwise, "section" only when it ends one (`stopWord`; design pass ruling 1). Pure.
 */
export const limitLine = (word: StopWord): string => `That’s today’s free reading. The voice stopped at the end of this ${word}.`;
