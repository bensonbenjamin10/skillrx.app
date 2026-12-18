import type { ListenManifest } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { BEAT_SECONDS, meterTick, type TickClock } from '../../meter/beat';
import { firstSentence, verdictLine } from './checkFlow';
import { checkKeys } from './clips';
import { endLine, limitLine } from './endCopy';
import { createSayer } from './sayer';

// R1-162 review fixes (code review H1, M1, L1, L6; UX U4, U7, U9).

describe('the meter clock (H1, M1)', () => {
  const at = (c: Partial<TickClock>): TickClock => ({ kind: 'read', seconds: 0, pending: false, ...c });
  it('sends again a beat that failed, also when the kind changes, and switches only once it is through', () => {
    // A read beat failed (pending), then Listen starts: the read beat goes again, the kind waits.
    let c = meterTick(at({ pending: true }), 'listen', 1, 60);
    expect(c).toMatchObject({ kind: 'read', send: true });
    // Still failing (offline): every tick tries it again.
    expect(meterTick(at({ pending: true }), 'listen', 1, 60).send).toBe(true);
    // Back online, it went: the next tick counts listening.
    c = meterTick(at({ pending: false, seconds: 0 }), 'listen', 1, 60);
    expect(c).toMatchObject({ kind: 'listen', seconds: 1, send: false });
    // And the reverse: a failed listen beat, then reading.
    expect(meterTick(at({ kind: 'listen', pending: true }), 'read', 1, 60)).toMatchObject({ kind: 'listen', send: true });
  });
  it('sends what was counted of the old kind first, as its own beat', () => {
    expect(meterTick(at({ seconds: 12 }), 'listen', 1, 60)).toMatchObject({ kind: 'read', seconds: 12, send: true });
  });
  it('counts listening by the clock, capped per beat, and sends at 30 s', () => {
    // A hidden tab: one tick after 50 s of playing counts the 50 s.
    expect(meterTick(at({ kind: 'listen' }), 'listen', 50, 60)).toMatchObject({ seconds: 50, send: true });
    expect(meterTick(at({ kind: 'listen', seconds: 40 }), 'listen', 600, 60).seconds).toBe(60);
    expect(meterTick(at({ kind: 'listen', seconds: BEAT_SECONDS - 2 }), 'listen', 1, 60).send).toBe(false);
  });
  it('counts nothing when nothing counts, but still sends a waiting beat', () => {
    expect(meterTick(at({ seconds: 5 }), null, 1, 60)).toMatchObject({ seconds: 5, send: false });
    expect(meterTick(at({ pending: true }), null, 1, 60).send).toBe(true);
  });
});

describe('Listen copy (L1, U7, U9)', () => {
  it('pluralises the minutes as shown', () => {
    expect(endLine({ kind: 'end', minutes: 0, right: 0, checks: 0 })).toBe('1 minute listened');
    expect(endLine({ kind: 'end', minutes: 11, right: 3, checks: 4 })).toBe('11 minutes listened · 3 of 4 checks right');
  });
  it('says where the voice stopped, by the rule', () => {
    expect(limitLine('section')).toBe('That’s today’s free reading. The voice stopped at the end of this section.');
    expect(limitLine('paragraph')).toContain('end of this paragraph.');
    expect(limitLine('table')).toContain('end of this table.');
  });
  it('gives the verdict with its takeaway', () => {
    expect(verdictLine(true, 'B', 'Stop, wait, re-culture, re-examine. Then decide.')).toBe('Right. Stop, wait, re-culture, re-examine.');
    expect(verdictLine(false, 'B', 'The antibiotic may be hiding the organism you need to find first.')).toBe('Not quite: it’s B. The antibiotic may be hiding the organism you need to find first.');
    expect(verdictLine(false, null, null)).toBe('Not quite: it’s another answer.');
    expect(firstSentence('No stop here')).toBe('No stop here');
  });
});

describe('spoken checks read the cue’s keys (L6)', () => {
  it('maps the numbers from the cue, not from screen order', () => {
    const m = { sections: [{ cues: [{ kind: 'check', questionId: 'q', keys: { '1': 'C', '2': 'A' } }] }] } as unknown as ListenManifest;
    expect(checkKeys(m, 'q')).toEqual({ '1': 'C', '2': 'A' });
    expect(checkKeys(m, 'x')).toBeNull();
  });
});

describe('Rx’s voice (M3, U4)', () => {
  it('primes its player inside the tap and says when it speaks', async () => {
    const log: string[] = [];
    let ended: (() => void) | null = null;
    const sayer = createSayer(
      (e) => {
        ended = e.ended;
        return { load: () => log.push('load'), prime: () => log.push('prime'), play: () => {}, pause: () => {}, seek: () => {}, setRate: () => {}, release: () => {} };
      },
      async (p) => p,
    );
    sayer.prime();
    expect(log).toEqual(['prime']);
    const seen: boolean[] = [];
    sayer.subscribe(() => seen.push(sayer.speaking()));
    const said = sayer.say({ path: '/p', span: [0, 1000] }, 1);
    await new Promise((r) => setTimeout(r, 0));
    expect(sayer.speaking()).toBe(true);
    ended!();
    await said;
    expect(sayer.speaking()).toBe(false);
    expect(seen).toEqual([true, false]);
  });
});
