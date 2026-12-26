import { describe, expect, it } from 'vitest';
import { clientIp, sameSite } from './own-request';

describe('who is asking', () => {
  it('reads the address only from the trusted header, never one the browser sets', () => {
    const h = new Headers({ 'x-real-ip': '49.36.10.5', 'x-forwarded-for': '1.2.3.4' });
    expect(clientIp(h, 'x-real-ip')).toBe('49.36.10.5');
    expect(clientIp(h, null)).toBeUndefined();
    expect(clientIp(new Headers({ 'x-forwarded-for': '1.2.3.4' }), 'x-real-ip')).toBeUndefined();
    expect(clientIp(new Headers({ 'x-real-ip': '1.2.3.4, 5.6.7.8' }), 'x-real-ip')).toBeUndefined();
  });
  it('takes a browser that sends no Sec-Fetch-Site by its origin, and refuses a hidden one', () => {
    const sent = (origin: string) => sameSite(new Headers({ 'content-type': 'application/json', host: 'skillrx.app', origin }), 'https://skillrx.app');
    expect(sent('https://skillrx.app')).toBe(true);
    expect(sent('https://elsewhere.test')).toBe(false);
    expect(sent('null')).toBe(false);
  });
});
