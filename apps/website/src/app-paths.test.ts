import { describe, expect, it } from 'vitest';
import { appRedirect } from './app-paths';

const APP = 'https://app.skillrx.app';

describe('appRedirect', () => {
  it('sends the app\'s old addresses on to the app, path and query kept', () => {
    expect(appRedirect('/legal/privacy.html', '', APP)).toBe('https://app.skillrx.app/legal/privacy.html');
    for (const p of ['/terms/2026-12-10', '/privacy']) expect(appRedirect(p, '', APP)).toBeNull();
    expect(appRedirect('/today', '?from=reminder', APP)).toBe('https://app.skillrx.app/today?from=reminder');
    expect(appRedirect('/connect-ai', '?request=abc', APP)).toBe('https://app.skillrx.app/connect-ai?request=abc');
    expect(appRedirect('/delete-account', '', APP)).toBe('https://app.skillrx.app/delete-account');
    expect(appRedirect('/delete-accounts', '', APP)).toBeNull();
    expect(appRedirect('/topic/fever-of-unknown-origin', '', APP)).toBe('https://app.skillrx.app/topic/fever-of-unknown-origin');
    expect(appRedirect('/sign-in/code', '', APP)).toBe('https://app.skillrx.app/sign-in/code');
  });

  it('keeps the site\'s own pages, and look-alike paths', () => {
    for (const p of ['/', '/plans', '/contact', '/get-the-app', '/pathology', '/todays', '/terms']) expect(appRedirect(p, '', APP)).toBeNull();
  });

  it('never redirects to itself when the app address is not set', () => {
    expect(appRedirect('/today', '', '/')).toBeNull();
  });
});
