import { describe, expect, it } from 'vitest';
import { appLinks, readConfig } from './config';

describe('readConfig', () => {
  it('takes only an origin from each URL, and never indexes unless told to', () => {
    const c = readConfig({ NODE_ENV: 'production', SKILLRX_API_URL: 'https://core.skillrx.app/v1/', SKILLRX_APP_URL: 'https://app.skillrx.app/x' });
    expect(c).toEqual({ apiUrl: 'https://core.skillrx.app', appUrl: 'https://app.skillrx.app', indexable: false, siteUrl: 'https://skillrx.app', websiteKey: null, clientIpHeader: 'x-real-ip', adMeasurement: false, waitlist: false, pen: false, problems: [] });
    expect(readConfig({ NODE_ENV: 'production', SKILLRX_PEN: 'on' }).pen).toBe(true);
    expect(readConfig({ NODE_ENV: 'production', SKILLRX_SITE_INDEXABLE: 'true' }).indexable).toBe(true);
    expect(readConfig({ NODE_ENV: 'production', WEBSITE_API_KEY: ' k ', SKILLRX_CLIENT_IP_HEADER: 'CF-Connecting-IP' })).toMatchObject({ websiteKey: 'k', clientIpHeader: 'cf-connecting-ip' });
    expect(readConfig({ NODE_ENV: 'production', SKILLRX_CLIENT_IP_HEADER: 'none' }).clientIpHeader).toBeNull();
    expect(readConfig({ NODE_ENV: 'production', SKILLRX_AD_MEASUREMENT: 'on' }).adMeasurement).toBe(true);
    expect(readConfig({ NODE_ENV: 'production', SKILLRX_AD_MEASUREMENT: 'true' }).adMeasurement).toBe(false);
    expect(readConfig({ NODE_ENV: 'production', SKILLRX_SITE_URL: 'https://www.skillrx.app/' }).siteUrl).toBe('https://www.skillrx.app');
  });

  it('in production a missing or non-http setting is a problem the health check reports', () => {
    const c = readConfig({ NODE_ENV: 'production', SKILLRX_API_URL: 'javascript:alert(1)' });
    expect(c.apiUrl).toBeNull();
    expect(c.problems).toEqual(['SKILLRX_API_URL', 'SKILLRX_APP_URL']);
  });

  it('locally it defaults to the dev servers', () => {
    expect(readConfig({ NODE_ENV: 'development' })).toMatchObject({ apiUrl: 'http://localhost:3000', appUrl: 'http://localhost:8081', problems: [] });
  });

  it('every door leads into the app, and the legal pages keep their fixed addresses', () => {
    expect(appLinks('https://skillrx.app')).toEqual({
      open: 'https://skillrx.app/',
      start: 'https://skillrx.app/sign-in',
      signIn: 'https://skillrx.app/sign-in',
      terms: 'https://skillrx.app/terms/2026-12-10',
      privacy: 'https://skillrx.app/privacy',
    });
  });
});
