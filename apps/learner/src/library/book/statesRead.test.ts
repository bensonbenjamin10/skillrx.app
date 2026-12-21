import type { LibraryStates } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { readStates } from './statesRead';

const states: LibraryStates = { notes: [{ slug: 'aki', state: 'read', minutes: 11, minutesLeft: null, checksAnswered: 5, checksRight: 4 }] };

/** A read the test answers by hand, counting the calls that reached the "server". */
function server() {
  let calls = 0;
  let answer: (s: LibraryStates | null) => void = () => undefined;
  let fail: (e: Error) => void = () => undefined;
  const read = () => {
    calls++;
    return new Promise<LibraryStates | null>((ok, no) => {
      answer = ok;
      fail = no;
    });
  };
  return { read, calls: () => calls, answer: (s: LibraryStates | null) => answer(s), fail: (e: Error) => fail(e) };
}

describe("the doctor's states, read once for everyone asking at the same instant (RCA build 4)", () => {
  it('two asks while the read is out make one call, and both get its answer', async () => {
    const s = server();
    const a = readStates('doc:own', s.read);
    const b = readStates('doc:own', s.read);
    expect(s.calls()).toBe(1);
    s.answer(states);
    await expect(a).resolves.toBe(states);
    await expect(b).resolves.toBe(states);
  });

  it('an ask after the answer reads again, so a note just read says so', async () => {
    const s = server();
    const a = readStates('doc:own', s.read);
    s.answer(states);
    await a;
    void readStates('doc:own', s.read);
    expect(s.calls()).toBe(2);
    s.answer(null);
  });

  it('a failure reaches both asks and is not kept', async () => {
    const s = server();
    const a = readStates('doc:own', s.read);
    const b = readStates('doc:own', s.read);
    s.fail(new Error('NETWORK'));
    await expect(a).rejects.toThrow('NETWORK');
    await expect(b).rejects.toThrow('NETWORK');
    const c = readStates('doc:own', s.read);
    expect(s.calls()).toBe(2);
    s.answer(states);
    await expect(c).resolves.toBe(states);
  });

  it('another doctor or subject is its own read', () => {
    const s = server();
    void readStates('doc:own', s.read);
    void readStates('doc:medicine', s.read);
    void readStates('other:own', s.read);
    expect(s.calls()).toBe(3);
  });

  it('a refocus reads afresh rather than joining a read begun before it, and later asks join the fresh one (review LOW-3)', async () => {
    const answers: Array<(s: LibraryStates | null) => void> = [];
    const read = () => new Promise<LibraryStates | null>((ok) => answers.push(ok));
    const old = readStates('doc:fresh', read);
    const fresh = readStates('doc:fresh', read, true);
    expect(answers).toHaveLength(2);
    const joined = readStates('doc:fresh', read);
    expect(answers).toHaveLength(2);
    const newer: LibraryStates = { notes: [] };
    answers[1]?.(newer);
    await expect(fresh).resolves.toBe(newer);
    await expect(joined).resolves.toBe(newer);
    // The old read settling late is not kept, and the next ask reads again.
    answers[0]?.(states);
    await expect(old).resolves.toBe(states);
    void readStates('doc:fresh', read);
    expect(answers).toHaveLength(3);
  });
});
