import { describe, expect, it, vi } from 'vitest';
import type { Env } from '../../../config/env';
import type { AiService } from '../../ai';
import { linePrompt, RxLines } from './rx-lines.service';
import { shapeOf } from '../domain/line';

const facts = { name: 'Dr Asha', topic: { title: 'Diabetic ketoacidosis', minutes: 14 }, cards: 0, streak: 1 };
const make = (reply: () => Promise<unknown>, on = true) => {
  const structured = vi.fn(reply);
  const ai = { available: true, structured } as unknown as AiService;
  return { lines: new RxLines(ai, { NUDGE_AI_LINES: on } as Env), structured };
};
const ok = (lines: string[]) => () => Promise.resolve({ ok: true, value: { lines } });

describe('RxLines (R1-214): templates written once a day per shape, checked, filled', () => {
  it('fills a checked template with her facts; refused templates are never used', async () => {
    const { lines } = make(ok(['You are behind on {topic} ({time}).', '{name}, {topic} is ready, {time}.']));
    expect(await lines.lineFor('reminder', facts, 'd1', '2026-12-18')).toBe('Dr Asha, Diabetic ketoacidosis is ready, 14 min.');
  });

  it('asks once per shape and day, whoever the doctor', async () => {
    const { lines, structured } = make(ok(['{name}, {topic} is ready, {time}.']));
    await Promise.all(['a', 'b', 'c'].map((d) => lines.lineFor('reminder', facts, d, '2026-12-18')));
    await lines.lineFor('reminder', { ...facts, name: 'Dr Ravi' }, 'e', '2026-12-18');
    expect(structured).toHaveBeenCalledTimes(1);
    await lines.lineFor('comeback', facts, 'a', '2026-12-18');
    await lines.lineFor('reminder', facts, 'a', '2026-12-19');
    expect(structured).toHaveBeenCalledTimes(3);
  });

  it('a failed ask, or one with nothing kept, gives null (the fixed words) and is tried again after 10 minutes', async () => {
    const { lines, structured } = make(() => Promise.resolve({ ok: false, code: 'AI_TIMEOUT' }));
    const t0 = Date.parse('2026-12-18T15:30:00Z');
    expect(await lines.lineFor('reminder', facts, 'a', '2026-12-18', t0)).toBeNull();
    expect(await lines.lineFor('reminder', facts, 'b', '2026-12-18', t0 + 60_000)).toBeNull();
    expect(structured).toHaveBeenCalledTimes(1);
    await lines.lineFor('reminder', facts, 'c', '2026-12-18', t0 + 11 * 60_000);
    expect(structured).toHaveBeenCalledTimes(2);
  });

  it('switched off, nothing is asked', async () => {
    const { lines, structured } = make(ok(['{topic} ({time}).']), false);
    expect(await lines.lineFor('reminder', facts, 'a', '2026-12-18')).toBeNull();
    expect(structured).not.toHaveBeenCalled();
  });

  it('the model is told the slots, never her facts', () => {
    const p = linePrompt(shapeOf('comeback', { name: 'Dr Ravi', topic: { title: 'Acute kidney injury', minutes: 17 }, cards: 0, streak: 1 }));
    expect(p).toMatch(/\{topic\}/);
    expect(p).not.toMatch(/Ravi|kidney|17/);
    expect(p).not.toMatch(/\{cards\}|\{streak\}/);
  });
});
