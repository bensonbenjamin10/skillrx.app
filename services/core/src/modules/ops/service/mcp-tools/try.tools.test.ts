import type { RxAsk } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { ApiCallError, type ApiCaller, type ApiRequest } from '../mcp-api';
import { answerLines, askAndWait } from './try.tools';

const base: RxAsk = { askId: '00000000-0000-4000-8000-000000000001', state: 'reading', question: 'Why?', topic: null, version: null, reading: [], answer: null, notInNote: null, check: null, noteChanged: false, left: 29, reported: false };

describe('answerLines: an Rx answer as the card’s lines', () => {
  it('gives the lead, then each part with its mark numbers', () => {
    const lines = answerLines({
      ...base,
      state: 'answer',
      answer: {
        lead: 'Cultures come first.',
        parts: [
          { type: 'point', text: 'Three sets before antibiotics', mark: 1 },
          { type: 'text', text: 'Then the echo.' },
          { type: 'compare', columns: ['TTE', 'TEE'], rows: [{ label: 'Sensitivity', cells: [{ text: 'lower', mark: 2 }, { text: 'higher', mark: null }] }] },
          { type: 'label', block: 'b-img', label: 'Vegetation', text: 'On the mitral valve.' },
          { type: 'clip', block: 'b-vid', title: 'Echo', chapter: null, from: 10, to: 40, durationSec: 90 },
        ],
        marks: [],
        sources: [],
        askNext: [],
      },
    });
    expect(lines).toEqual(['Cultures come first.', '• Three sets before antibiotics [1]', 'Then the echo.', 'TTE | TEE', 'Sensitivity: lower [2] | higher', 'Picture label “Vegetation”: On the mitral valve.', 'Video “Echo”, 10–40 s']);
  });

  it('says what the note does not give, and nothing while Rx reads or when it failed', () => {
    expect(answerLines({ ...base, state: 'notInNote', notInNote: { missing: 'The dose in children.', says: 'Adults: 2 g.', sources: [] } })).toEqual(['Not in the note: The dose in children.', 'The note says: Adults: 2 g.']);
    expect(answerLines(base)).toEqual([]);
    expect(answerLines({ ...base, state: 'unavailable' })).toEqual([]);
  });
});

describe('askAndWait: ask, wait as the app does, and never leave an ask running', () => {
  const id = base.askId;
  /** Answers each call from `replies` in order; a thrown reply is a failed route. */
  const apiOf = (replies: Array<RxAsk | Error>) => {
    const calls: string[] = [];
    const api: ApiCaller = {
      call: async (req: ApiRequest) => {
        calls.push(`${req.method} ${req.path}`);
        const next = replies.shift();
        if (!next || next instanceof Error) return { status: 500, body: { error: { code: 'INTERNAL', message: 'down' } } };
        return { status: 200, body: { ask: next } };
      },
    };
    return { api, calls };
  };
  const answered: RxAsk = { ...base, state: 'notInNote', notInNote: { missing: 'x', says: null, sources: [] } };
  const stopped: RxAsk = { ...base, state: 'unavailable', left: 30 };
  const noWait = async () => undefined;

  it('polls until Rx answers', async () => {
    const { api, calls } = apiOf([base, base, answered]);
    expect((await askAndWait(api, id, {}, Date.now(), noWait)).state).toBe('notInNote');
    expect(calls).toEqual(['POST /v1/rx/ask', `GET /v1/rx/asks/${id}`, `GET /v1/rx/asks/${id}`]);
  });

  it('stops the ask when the wait runs out, and takes an answer that arrived in that instant', async () => {
    const late = apiOf([base, stopped]);
    expect((await askAndWait(late.api, id, {}, Date.now() - 60_000, noWait)).state).toBe('unavailable');
    expect(late.calls).toEqual(['POST /v1/rx/ask', `POST /v1/rx/asks/${id}/cancel`]);
    const justInTime = apiOf([base, answered]);
    expect((await askAndWait(justInTime.api, id, {}, Date.now() - 60_000, noWait)).state).toBe('notInNote');
  });

  it('stops the ask when a poll fails, and reports the route’s own error', async () => {
    const { api, calls } = apiOf([base, new Error('poll'), stopped]);
    await expect(askAndWait(api, id, {}, Date.now(), noWait)).rejects.toBeInstanceOf(ApiCallError);
    expect(calls).toEqual(['POST /v1/rx/ask', `GET /v1/rx/asks/${id}`, `POST /v1/rx/asks/${id}/cancel`]);
  });

  it('an ask the route refuses (the day is used up) is never polled or stopped', async () => {
    const { api, calls } = apiOf([new Error('limit')]);
    await expect(askAndWait(api, id, {}, Date.now(), noWait)).rejects.toBeInstanceOf(ApiCallError);
    expect(calls).toEqual(['POST /v1/rx/ask']);
  });
});
