import { randomUUID } from 'node:crypto';
import { RX_ANSWER_WAIT_MS, RX_QUESTION_MAX, type RxAsk, type RxAskResponse, SEARCH_QUERY_MAX, SEARCH_QUERY_MIN, type SearchProbeResponse, type SearchResponse, SegmentId, Slug } from '@skillrx/contracts';
import { z } from 'zod';
import { callJson } from '../mcp-api';
import { type AdminTool, readTool } from '../mcp-tool-types';

/**
 * Try what a doctor would get, as the connected admin, against the real models of this deployment: a search, a search
 * with its distances (to tune the floor), and one Ask Rx question. They call the doctor's own routes, so scope, rate
 * limits and the day's 30 answers apply to the admin as to anyone.
 */
const Words = z.string().trim().min(SEARCH_QUERY_MIN).max(SEARCH_QUERY_MAX);
const short = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);
const FOUND_BY = { keyword: 'words', meaning: 'meaning', both: 'words + meaning' } as const;

const trySearch = readTool({
  name: 'try_search',
  title: 'Try a search',
  description:
    'Runs a doctor’s search as you (your own specialty’s notes and depth) and shows what comes back: the notes’ passages and the questions found, and whether each was found by its words, its meaning, or both. Use it to see what doctors get for a phrase. Changes nothing.',
  capability: 'content.read',
  tier: 'read',
  input: z.object({ q: Words, scope: z.enum(['all', 'notes', 'questions']).optional() }),
  async run({ api }, input) {
    const r = await callJson<SearchResponse>(api, { method: 'POST', path: '/v1/search', body: { q: input.q, scope: input.scope ?? 'all' } });
    const notes = r.notes?.items ?? [];
    const questions = r.questions?.items ?? [];
    const rows = [
      ...notes.map((h) => ['Note', h.topic.slug, h.section ?? '—', FOUND_BY[h.matchedBy], short(h.excerpt, 140)]),
      ...questions.map((h) => ['Question', h.topic.slug, h.section ?? '—', FOUND_BY[h.matchedBy], short(h.excerpt, 140)]),
    ];
    return {
      summary: `${notes.length} passage${notes.length === 1 ? '' : 's'} and ${questions.length} question${questions.length === 1 ? '' : 's'} for “${input.q}”${r.degraded ? ', by words only (the meaning model did not answer)' : ''}.`,
      view: {
        kind: 'card',
        title: rows.length ? `Search: “${short(input.q, 60)}”` : `Nothing found for “${short(input.q, 60)}”`,
        tone: r.degraded ? 'warn' : 'neutral',
        facts: [
          { label: 'Book', value: r.book ?? 'nothing published for your specialty' },
          { label: 'Meaning search', value: r.degraded ? 'did not run: words only' : 'ran' },
        ],
        table: { columns: ['Kind', 'Note', 'Section', 'Found by', 'Passage'], rows },
      },
      data: r,
    };
  },
});

const probeSearch = readTool({
  name: 'probe_search',
  title: 'Probe search for one phrase',
  description:
    'For tuning search: the nearest passages to a phrase by meaning, each with its distance (0 the same, 1 unrelated), whether its words matched too, and whether a doctor’s search would show it (inside the distance floor, or a word match). Searches your own specialty’s notes unless a specialty id (from list_onboarding_options) is given. Doctors never see distances. Changes nothing.',
  capability: 'ops.read',
  tier: 'read',
  input: z.object({ q: Words, specialtyId: z.string().trim().min(1).max(80).optional(), segment: SegmentId.optional() }),
  async run({ api }, input) {
    const r = await callJson<SearchProbeResponse>(api, { method: 'POST', path: '/v1/admin/search/probe', body: input });
    const shown = r.hits.filter((h) => h.shown).length;
    return {
      summary: `${r.hits.length} passage${r.hits.length === 1 ? '' : 's'} for “${input.q}”, ${shown} a doctor would see (floor ${r.floor}).${r.embedded ? '' : ' The meaning model did not answer: words only.'}`,
      view: {
        kind: 'card',
        title: `Probe: “${short(input.q, 60)}”`,
        tone: r.embedded ? 'neutral' : 'warn',
        facts: [
          { label: 'Notes of', value: `${r.specialtyId}${r.segment ? `, ${r.segment}` : ''}` },
          { label: 'Floor', value: String(r.floor) },
          { label: 'Model', value: r.embedded ? r.model : 'did not answer' },
        ],
        table: {
          columns: ['Distance', 'Words', 'Shown', 'Note', 'Section', 'Passage'],
          rows: r.hits.map((h) => [h.distance === null ? '—' : h.distance.toFixed(3), h.keyword ?? '—', h.shown ? 'yes' : 'no', h.topic, h.section ?? '—', short(h.excerpt, 120)]),
        },
      },
      data: r,
    };
  },
});

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
const POLL_MS = 500;

/** An answer as lines of text, for the card: the lead, then each part. */
export function answerLines(a: RxAsk): string[] {
  if (a.state === 'notInNote' && a.notInNote) return [`Not in the note: ${a.notInNote.missing}`, ...(a.notInNote.says ? [`The note says: ${a.notInNote.says}`] : [])];
  if (a.state !== 'answer' || !a.answer) return [];
  const mark = (n: number | null) => (n === null ? '' : ` [${n}]`);
  return [
    a.answer.lead,
    ...a.answer.parts.flatMap((p) => {
      if (p.type === 'compare') return [`${p.columns[0]} | ${p.columns[1]}`, ...p.rows.map((row) => `${row.label}: ${row.cells[0].text}${mark(row.cells[0].mark)} | ${row.cells[1].text}${mark(row.cells[1].mark)}`)];
      if (p.type === 'point') return [`• ${p.text}${mark(p.mark)}`];
      if (p.type === 'text') return [p.text];
      if (p.type === 'label') return [`Picture label “${p.label}”: ${p.text}`];
      return [`Video “${p.title}”, ${p.from}–${p.to} s`];
    }),
  ];
}

const STATE_TITLE: Record<RxAsk['state'], string> = { answer: 'Rx answered', notInNote: 'Rx: the note does not say', unavailable: 'Rx did not answer', reading: 'Rx is still reading' };

const tryAskRx = readTool({
  name: 'try_ask_rx',
  title: 'Try an Ask Rx question',
  description:
    'Asks Rx one question as you, with the real model, and shows the answer a doctor would get: its lines, the places in the note it points at, its sources, and how long it took. Give a live note’s slug (and a block id, and a part id within it, to ask about one line), or leave them out to ask across your specialty’s notes as Search does. It is a real ask: it uses one of your own 30 answers for today and is kept in your own ask history. Nothing a learner sees changes.',
  capability: 'content.read',
  tier: 'read',
  input: z
    .object({ question: z.string().trim().min(2).max(RX_QUESTION_MAX), topic: Slug.optional(), block: z.string().trim().min(1).max(120).optional(), part: z.string().trim().min(1).max(120).optional() })
    .refine((i) => !i.block || !!i.topic, { path: ['topic'], message: 'a block needs its topic' })
    .refine((i) => !i.part || !!i.block, { path: ['block'], message: 'a part needs its block' }),
  async run({ api }, input) {
    const askId = randomUUID();
    const started = Date.now();
    const anchor = input.block ? { block: input.block, ...(input.part ? { part: input.part } : {}) } : undefined;
    let { ask } = await callJson<RxAskResponse>(api, { method: 'POST', path: '/v1/rx/ask', body: { askId, question: input.question, ...(input.topic ? { topic: input.topic } : {}), ...(anchor ? { anchor } : {}) } });
    // The app's own wait: ask again about twice a second, as long as the app would.
    while (ask.state === 'reading' && Date.now() - started < RX_ANSWER_WAIT_MS + 2_000) {
      await sleep(POLL_MS);
      ({ ask } = await callJson<RxAskResponse>(api, { method: 'GET', path: `/v1/rx/asks/${askId}` }));
    }
    const seconds = ((Date.now() - started) / 1000).toFixed(1);
    const lines = answerLines(ask);
    const sources = (ask.answer?.sources ?? ask.notInNote?.sources ?? []).map((s) => `${s.topic.slug} › ${s.label}`);
    const marks = ask.answer?.marks ?? [];
    return {
      summary: `${STATE_TITLE[ask.state]} in ${seconds} s${lines[0] ? `: ${short(lines[0], 200)}` : '.'} ${ask.left} of your answers are left today.`,
      view: {
        kind: 'card',
        title: STATE_TITLE[ask.state],
        subtitle: short(input.question, 120),
        tone: ask.state === 'answer' ? 'good' : ask.state === 'notInNote' ? 'neutral' : 'warn',
        facts: [
          { label: 'Asked of', value: ask.topic ? `${ask.topic.slug}${ask.version === null ? '' : ` v${ask.version}`}${input.block ? `, ${input.block}${input.part ? `#${input.part}` : ''}` : ''}` : 'all your notes' },
          { label: 'Took', value: `${seconds} s` },
          { label: 'Read', value: ask.reading.map((x) => `${x.section} (${x.what})`).join('; ') || '—' },
          { label: 'Points at', value: marks.length ? marks.map((m) => `${m.n}: ${m.block}${m.part ? `#${m.part}` : ''}`).join(', ') : '—' },
          { label: 'Sources', value: sources.join('; ') || '—' },
          { label: 'Left today', value: String(ask.left) },
        ],
        notes: [...lines, ...(ask.answer?.askNext.length ? [`Rx suggests next: ${ask.answer.askNext.join(' / ')}`] : []), ...(ask.state === 'reading' ? ['Rx had not answered when the wait ran out.'] : [])],
      },
      data: { ask, seconds: Number(seconds) },
    };
  },
});

export const TRY_TOOLS: AdminTool[] = [trySearch, probeSearch, tryAskRx];
