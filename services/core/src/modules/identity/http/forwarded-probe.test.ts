import { afterEach, describe, expect, it, vi } from 'vitest';
import { forwardedFields, logForwarded } from './forwarded-probe';

const req = { headers: { 'x-forwarded-for': '49.36.10.5, 100.64.0.2' }, ip: '100.64.0.2' };

describe('the forwarded-address probe (AUTH_LOG_FORWARDED)', () => {
  afterEach(() => vi.restoreAllMocks());
  it('reports the raw header, the derived ip and the source key', () => {
    expect(forwardedFields(req)).toEqual({ xForwardedFor: '49.36.10.5, 100.64.0.2', ip: '100.64.0.2', sourceKey: '100.64.0.2' });
    expect(forwardedFields({ headers: {}, ip: '2401:4900:1c2a:7f3e::9' })).toEqual({ xForwardedFor: null, ip: '2401:4900:1c2a:7f3e::9', sourceKey: '2401:4900:1c2a::/48' });
  });
  it('logs only when switched on', () => {
    const out = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    logForwarded(false, 'start', req);
    expect(out).not.toHaveBeenCalled();
    logForwarded(true, 'verify', req);
    const line = JSON.parse(String(out.mock.calls[0]![0])) as Record<string, unknown>;
    expect(line).toMatchObject({ code: 'AUTH_FORWARDED', xForwardedFor: '49.36.10.5, 100.64.0.2', ip: '100.64.0.2' });
  });
});
