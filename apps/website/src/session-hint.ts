import { SESSION_HINT_COOKIE } from '@skillrx/contracts';
import { cookies } from 'next/headers';

/** True when the API's harmless hint says this browser is signed in to the app (no token: only `1`). */
export const hintSaysSignedIn = (value: string | undefined): boolean => value === '1';

/**
 * Whether the header offers "Open SkillRx" (board SignedWeb, SignedPhone): read on the server, so the header is right
 * in the first paint. It never redirects: a hint that outlived its session only means the app asks to sign in.
 */
export async function signedInHint(): Promise<boolean> {
  return hintSaysSignedIn((await cookies()).get(SESSION_HINT_COOKIE)?.value);
}
