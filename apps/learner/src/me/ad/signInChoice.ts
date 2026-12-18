import { AD_NOTICE_VERSION, type AdMeasurementAtSignIn } from '@skillrx/contracts';
import { useSyncExternalStore } from 'react';

/**
 * The notice's switch during sign-in (spec rule 8): her choice survives "Change number", the SMS route, a resent code
 * and, on the web, a reload (kept in this tab's sessionStorage; the apps keep it in memory). Starts on and untouched.
 * Cleared once sign-in finishes, so the next sign-in on this device starts from the beginning.
 */
export interface SignInChoice {
  allowed: boolean;
  touched: boolean;
}

const KEY = 'skillrx.signin.adMeasurement.v1';
const START: SignInChoice = { allowed: true, touched: false };
const listeners = new Set<() => void>();
let kept: SignInChoice | null = null;
/** Tests only: forget what this module holds in memory, as a reload does. */
export const forgetForTest = (): void => {
  kept = null;
};

// Only a browser has sessionStorage; the apps keep the choice in memory.
const storage = (): Storage | null => {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    return null;
  }
};

export function signInChoice(): SignInChoice {
  if (kept) return kept;
  let read: SignInChoice = START;
  try {
    const raw = storage()?.getItem(KEY);
    if (raw === 'off') read = { allowed: false, touched: true };
    else if (raw === 'on') read = { allowed: true, touched: true };
  } catch {
    // Nothing kept: on and untouched.
  }
  kept = read;
  return kept;
}

function put(next: SignInChoice | null): void {
  kept = next;
  try {
    if (next?.touched) storage()?.setItem(KEY, next.allowed ? 'on' : 'off');
    else storage()?.removeItem(KEY);
  } catch {
    // A choice that cannot be kept across a reload still holds in memory.
  }
  for (const tell of listeners) tell();
}

export const setSignInAllowed = (allowed: boolean): void => put({ allowed, touched: true });
/** Sign-in finished (or a fresh number screen after a finished one): forget the choice. */
export const clearSignInChoice = (): void => put(null);

/** What verify sends with the code. Every build that shows the terms line sends it (server rule 2). */
export function atSignIn(app: string): AdMeasurementAtSignIn {
  const c = signInChoice();
  return { allowed: c.allowed, touched: c.touched, notice: AD_NOTICE_VERSION, app };
}

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => {
    listeners.delete(tell);
  };
};
export function useSignInChoice(): SignInChoice {
  return useSyncExternalStore(subscribe, signInChoice, signInChoice);
}
