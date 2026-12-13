import { describe, expect, it } from 'vitest';
import { appLinks, readConfig } from './config';

describe('readConfig', () => {
  it('takes only an origin from each URL, and never indexes unless told to', () => {
    const c = readConfig({ NODE_ENV: 'production', SKILLRX_API_URL: 'https://core.skillrx.app/v1/', SKILLRX_APP_URL: 'https://app.skillrx.app/x' });
    expect(c).toEqual({ apiUrl: 'https://core.skillrx.app', appUrl: 'https://app.skillrx.app', indexable: false });
    expect(readConfig({ NODE_ENV: 'production', SKILLRX_SITE_INDEXABLE: 'true' }).indexable).toBe(true);
  });

  it('in production with no API setting it has no API (the page renders its fallbacks), and the app is skillrx.app', () => {
    const c = readConfig({ NODE_ENV: 'production', SKILLRX_API_URL: 'not a url' });
    expect(c.apiUrl).toBeNull();
    expect(c.appUrl).toBe('https://skillrx.app');
  });

  it('every door leads into the app, and the legal pages keep their fixed addresses', () => {
    expect(appLinks('https://skillrx.app')).toEqual({
      start: 'https://skillrx.app/sign-in',
      signIn: 'https://skillrx.app/sign-in',
      terms: 'https://skillrx.app/terms/2026-12-10',
      privacy: 'https://skillrx.app/privacy',
    });
  });
});
