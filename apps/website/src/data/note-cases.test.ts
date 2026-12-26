import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PenPad } from '../components/home/PenPad';
import { DECISION } from './decision';
import { INDIA_LEAD, INDIA_LINES } from './india-lines';
import { NOTE_CASES } from './note-cases';

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- a note as its file holds it
const root = resolve(__dirname, '../../../../content');
const files = readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap((d) => readdirSync(join(root, d.name)).map((f) => join(root, d.name, f)));
const noteOf = (slug: string): Json => JSON.parse(readFileSync(files.find((f) => f.endsWith(`/${slug}.json`))!, 'utf8'));
/** A run of words with its markup, spaces and apostrophes evened out: the note keeps bold as spans or as `**`. */
const curly = (s: string) => s.replace(/(?<=[A-Za-z])'(?=[A-Za-z])/g, '’');
const plain = (t: unknown): string => curly(typeof t === 'string' ? t : Array.isArray(t) ? t.map((x) => (typeof x === 'string' ? x : (x as Json).text)).join('') : '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
const allWords = (v: unknown): string[] => (typeof v === 'string' ? [plain(v)] : Array.isArray(v) ? [plain(v), ...v.flatMap(allWords)] : v && typeof v === 'object' ? Object.values(v).flatMap(allWords) : []);

describe('the words on the home page are the notes’ own', () => {
  it.each(NOTE_CASES.map((c) => [c.title, c] as const))('%s: passage, question and answers', (_t, c) => {
    const note = noteOf(c.note);
    expect(note.topic.title.startsWith(c.title)).toBe(true);
    expect(note.topic.segments.find((s: Json) => s.segment === 'resident').minutes).toBe(c.minutes);
    expect(note.blocks.map((b: Json) => plain(b.content ?? b.text)).some((w: string) => w.includes(plain([...c.text])))).toBe(true);
    const q = note.questions.find((x: Json) => plain(x.stem) === c.question.stem);
    expect(q, 'the question').toBeDefined();
    expect(q.options.map((o: Json) => [o.key, plain(o.text)])).toEqual(c.question.options.map((o) => [o.key, o.text]));
    expect(q.correct).toBe(c.question.correct);
    for (const [k, why] of Object.entries(c.question.feltRight)) expect(plain(q.explanation.whyYourPickFeltRight[k])).toBe(why);
    expect(allWords(q.explanation)).toContain(plain([...c.question.why]));
    expect(allWords(q)).toContain(c.question.cue);
  });

  const fuo = noteOf('fever-of-unknown-origin');
  it('the decision path is the note’s, step for step', () => {
    expect(DECISION).toEqual(JSON.parse(curly(JSON.stringify(fuo.blocks.find((b: Json) => b.id === 'b-fuo-algorithm').nodes))));
  });
  it('the India passage is in the note', () => {
    const words = allWords(fuo.blocks).join(' ');
    expect(words).toContain(INDIA_LEAD);
    for (const l of INDIA_LINES) expect(words).toContain(`${l.name}${l.rest}`.trim());
  });
  it('the pen pad’s passage is in the note', () => {
    const passage = /<p>(Classic FUO.*?)<\/p>/.exec(renderToStaticMarkup(createElement(PenPad)))![1]!.replace(/<\/?b>/g, '');
    expect(allWords(fuo.blocks).join(' ')).toContain(passage);
  });
});
