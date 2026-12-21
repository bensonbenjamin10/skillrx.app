import { describe, expect, it, vi } from 'vitest';
import { loggedFetch, pathOf } from './netLog';

describe('loggedFetch', () => {
  it('logs a call that got no answer with its error name and wait, and rethrows it', async () => {
    const log = vi.fn();
    let t = 1000;
    const err = Object.assign(new Error('signal timed out'), { name: 'TimeoutError' });
    const f = loggedFetch(vi.fn(async () => { t = 16000; throw err; }), log, () => t);
    await expect(f('https://core.example/v1/today?x=1')).rejects.toBe(err);
    expect(log).toHaveBeenCalledWith('NET_FAIL', { method: 'GET', path: '/v1/today', error: 'TimeoutError', message: 'signal timed out', ms: 15000 });
  });
  it('logs a 5xx answer and passes it through; a 4xx or 2xx logs nothing', async () => {
    const log = vi.fn();
    const five = loggedFetch(vi.fn(async () => new Response('', { status: 502 })), log, () => 0);
    expect((await five('https://core.example/v1/me', { method: 'POST' })).status).toBe(502);
    expect(log).toHaveBeenCalledWith('NET_STATUS', { method: 'POST', path: '/v1/me', status: 502, ms: 0 });
    log.mockClear();
    await loggedFetch(vi.fn(async () => new Response('{}', { status: 401 })), log)('https://core.example/v1/me');
    await loggedFetch(vi.fn(async () => new Response('{}', { status: 200 })), log)('https://core.example/v1/me');
    expect(log).not.toHaveBeenCalled();
  });
  it('keeps the path only, never the host, query or a record key', () => {
    expect(pathOf('https://h.example/v1/topics/fever-of-unknown-origin?token=abc')).toBe('/v1/topics/fever-of-unknown-origin');
    expect(pathOf('/v1/me?x=1')).toBe('/v1/me');
    expect(pathOf(new URL('https://h.example/v1/health'))).toBe('/v1/health');
    expect(pathOf('https://h.example/v1/learning/notes/3f2b1c9e-1a2b-4c3d-8e9f-0a1b2c3d4e5f')).toBe('/v1/learning/notes/:id');
    expect(pathOf('https://h.example/v1/billing/checkout/order_Nx81Kd02mQ7a')).toBe('/v1/billing/checkout/:id');
    expect(pathOf('https://h.example/v1/cards/42/answer')).toBe('/v1/cards/:id/answer');
    expect(pathOf('https://h.example')).toBe('/');
  });
  it('never lets a throwing logger change the answer, and keeps URLs out of the message', async () => {
    const boom = () => {
      throw new Error('log full');
    };
    const ok = loggedFetch(vi.fn(async () => new Response('', { status: 503 })), boom);
    expect((await ok('https://h.example/v1/me')).status).toBe(503);
    const err = new TypeError('failed to connect to https://h.example/v1/me?t=1');
    await expect(loggedFetch(vi.fn(async () => Promise.reject(err)), boom)('https://h.example/v1/me')).rejects.toBe(err);
    const log = vi.fn();
    await expect(loggedFetch(vi.fn(async () => Promise.reject(err)), log, () => 0)('https://h.example/v1/me')).rejects.toBe(err);
    expect(log).toHaveBeenCalledWith('NET_FAIL', { method: 'GET', path: '/v1/me', error: 'TypeError', message: 'failed to connect to <url>', ms: 0 });
  });
  it('logs an Android-style abort as it came', async () => {
    const log = vi.fn();
    const abort = Object.assign(new Error('Aborted'), { name: 'AbortError' });
    await expect(loggedFetch(vi.fn(async () => Promise.reject(abort)), log, () => 0)('https://h.example/v1/today')).rejects.toBe(abort);
    expect(log).toHaveBeenCalledWith('NET_FAIL', expect.objectContaining({ path: '/v1/today', error: 'AbortError', message: 'Aborted' }));
  });
});
