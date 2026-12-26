/** A page never waits longer than this for the API (one try, no retries): past it, the section's fallback. */
export const TIMEOUT_MS = 2_500;

export const codeOf = (e: unknown): string => (e && typeof e === 'object' && 'code' in e ? String((e as { code: unknown }).code) : 'UNKNOWN');
