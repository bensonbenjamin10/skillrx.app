import { describe, expect, it, vi } from 'vitest';
import { leaveOnce } from './leaveOnce';

describe('leaving a note while its finish is on its way (R1-266)', () => {
  it('goes back once for two taps', async () => {
    const out = leaveOnce();
    const back = vi.fn();
    let sent!: (v: string) => void;
    const finish = new Promise<string>((r) => (sent = r));
    const taps = [out.go(finish, back), out.go(finish, back)];
    sent('first');
    await Promise.all(taps);
    expect(back).toHaveBeenCalledTimes(1);
    expect(back).toHaveBeenCalledWith('first');
  });
  it('goes nowhere once she has left another way', async () => {
    const out = leaveOnce();
    const back = vi.fn();
    const going = out.go(Promise.resolve(null), back);
    out.gone();
    await going;
    expect(back).not.toHaveBeenCalled();
  });
  it('goes at once with nothing to wait for, and again when she comes back to it', () => {
    const out = leaveOnce();
    const back = vi.fn();
    void out.go(null, back);
    expect(back).toHaveBeenCalledTimes(1);
    out.gone();
    out.here();
    void out.go(null, back);
    expect(back).toHaveBeenCalledTimes(2);
  });
});
