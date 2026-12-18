import { AD_NOTICE_VERSION } from '@skillrx/contracts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { atSignIn, clearSignInChoice, forgetForTest, setSignInAllowed, signInChoice } from './signInChoice';

function fakeSessionStorage() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
}

describe('the sign-in choice (spec rule 8)', () => {
  afterEach(() => {
    clearSignInChoice();
    forgetForTest();
    vi.unstubAllGlobals();
  });

  it('starts on and untouched, and is sent with the notice version and the app version', () => {
    expect(signInChoice()).toEqual({ allowed: true, touched: false });
    expect(atSignIn('1.2.3')).toEqual({ allowed: true, touched: false, notice: AD_NOTICE_VERSION, app: '1.2.3' });
  });

  it('keeps her off across a web reload, and forgets it once sign-in finishes', () => {
    vi.stubGlobal('sessionStorage', fakeSessionStorage());
    setSignInAllowed(false);
    forgetForTest(); // a reload: memory is gone, the tab's storage is not
    expect(signInChoice()).toEqual({ allowed: false, touched: true });
    clearSignInChoice();
    forgetForTest();
    expect(signInChoice()).toEqual({ allowed: true, touched: false });
  });

  it('holds in memory where there is no sessionStorage (the apps)', () => {
    vi.stubGlobal('sessionStorage', undefined);
    setSignInAllowed(false);
    expect(atSignIn('x').allowed).toBe(false);
  });
});
