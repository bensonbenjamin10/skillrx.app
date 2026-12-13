/**
 * The Postgres error code of a failure (57014: the statement's time ran out), looked for down its causes; `unknown`
 * when there is none. For logs: a driver's message can carry the SQL and what a doctor typed, a code never does.
 */
export const pgCode = (e: unknown): string => {
  for (let x: unknown = e, i = 0; x && typeof x === 'object' && i < 4; x = (x as { cause?: unknown }).cause, i++) {
    const code = (x as { code?: unknown }).code;
    if (typeof code === 'string') return code;
  }
  return 'unknown';
};
