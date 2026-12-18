import { describe, expect, it, vi } from 'vitest';
import type { Env } from '../../../config/env';
import type { AiService } from '../../ai';
import { shapeOf, shapeKey } from '../domain/line';
import { linePrompt, RxLines, SHAPES, templateId } from './rx-lines.service';

const facts = { name: 'Dr Asha', topic: { title: 'Diabetic ketoacidosis', minutes: 14 }, cards: 0, streak: 1 };
const T0 = Date.parse('2026-12-18T15:30:00Z');
type Mode = 'off' | 'shadow' | 'on';
const make = (reply: (prompt: string) => Promise<unknown>, mode: Mode = 'on') => {
  const structured = vi.fn((ask: { prompt: string }) => reply(ask.prompt));
  const ai = { available: true, structured } as unknown as AiService;
  return { lines: new RxLines(ai, { NUDGE_AI_LINES: mode } as unknown as Env), structured };
};
const ok = (lines: string[]) => () => Promise.resolve({ ok: true, value: { lines } });
const good = '{name}, {topic} is ready for you, {time}.';

describe('RxLines (R1-214): templates written in the background, checked, filled', () => {
  it('nothing until the day is written; then a checked template filled with her facts', async () => {
    const { lines, structured } = make(ok(['Your exams are close: {topic} ({time}).', good]));
    expect(lines.lineFor('reminder', facts, 'd1', '2026-12-18', T0)).toBeNull();
    lines.warm(T0);
    await lines.settled();
    expect(structured).toHaveBeenCalledTimes(SHAPES.length);
    expect(lines.lineFor('reminder', facts, 'd1', '2026-12-18', T0)).toEqual({ line: 'Dr Asha, Diabetic ketoacidosis is ready for you, 14 min.', template: templateId(good) });
  });

  it('writes each shape once a day; the next UTC day writes again', async () => {
    const { lines, structured } = make(ok([good]));
    lines.warm(T0);
    lines.warm(T0);
    await lines.settled();
    lines.warm(T0 + 60_000);
    await lines.settled();
    expect(structured).toHaveBeenCalledTimes(SHAPES.length);
    lines.warm(T0 + 24 * 3_600_000);
    await lines.settled();
    expect(structured).toHaveBeenCalledTimes(2 * SHAPES.length);
  });

  it('a failed or throwing ask gives the fixed words, and is asked again after 30 minutes', async () => {
    let n = 0;
    const { lines, structured } = make(() => (n++ % 2 ? Promise.reject(new Error('boom')) : Promise.resolve({ ok: false, code: 'AI_TIMEOUT' })));
    lines.warm(T0);
    await lines.settled();
    expect(lines.lineFor('reminder', facts, 'a', '2026-12-18', T0)).toBeNull();
    lines.warm(T0 + 10 * 60_000);
    await lines.settled();
    expect(structured).toHaveBeenCalledTimes(SHAPES.length);
    lines.warm(T0 + 31 * 60_000);
    await lines.settled();
    expect(structured).toHaveBeenCalledTimes(2 * SHAPES.length);
  });

  it('shadow writes the templates but sends the fixed words; off asks nothing', async () => {
    const shadow = make(ok([good]), 'shadow');
    shadow.lines.warm(T0);
    await shadow.lines.settled();
    expect(shadow.structured).toHaveBeenCalled();
    expect(shadow.lines.lineFor('reminder', facts, 'a', '2026-12-18', T0)).toBeNull();
    const off = make(ok([good]), 'off');
    off.lines.warm(T0);
    await off.lines.settled();
    expect(off.structured).not.toHaveBeenCalled();
  });

  it('every kind of day with something to do has a shape', () => {
    expect(SHAPES).toHaveLength(24);
    expect(new Set(SHAPES.map(shapeKey)).size).toBe(24);
  });

  it('the model is told the slots and the allowed words, never her facts or time away', () => {
    const p = linePrompt(shapeOf('comeback', { name: 'Dr Ravi', topic: { title: 'Acute kidney injury', minutes: 17 }, cards: 0, streak: 1 }));
    expect(p).toMatch(/\{topic\}/);
    expect(p).not.toMatch(/Ravi|kidney|17/);
    expect(p).not.toMatch(/\{cards\}|\{streak\}/);
    expect(p).toMatch(/Do not mention any time away/);
  });
});
