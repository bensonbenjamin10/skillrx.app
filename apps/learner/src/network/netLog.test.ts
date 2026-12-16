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
  it('keeps the path only, never the host or query', () => {
    expect(pathOf('https://h.example/v1/topics/fuo?token=abc')).toBe('/v1/topics/fuo');
    expect(pathOf('/v1/me?x=1')).toBe('/v1/me');
    expect(pathOf(new URL('https://h.example/v1/health'))).toBe('/v1/health');
  });
});
