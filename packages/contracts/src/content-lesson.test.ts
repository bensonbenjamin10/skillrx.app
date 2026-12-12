import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AuthoringTuning, lessonPartIds, ReadBlock, TopicDocument, tuningAdvice, type TopicDocumentInput } from './index';

/** A minimal valid v2 document (fictional, not medical content) that a lesson is added to. */
const doc = (edit: (d: TopicDocumentInput) => void = () => undefined): unknown => {
  const d: TopicDocumentInput = {
    schemaVersion: 2,
    topic: { slug: 't', title: 'T', book: 'b', chapter: 1, order: 0, highYield: false, segments: [{ segment: 'pg', minutes: 5 }] },
    source: { pages: { from: 1, to: 2 } },
    drafting: { model: 'editor', draftedAt: '2026-12-10T00:00:00Z' },
    blocks: [
      { type: 'heading', id: 's1', level: 1, text: 'One', minutes: 3 },
      { type: 'text', id: 'b1', content: 'One.' },
    ],
    cards: [],
  };
  edit(d);
  return d;
};
const paths = (d: unknown) => {
  const r = TopicDocument.safeParse(d);
  return r.success ? [] : r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
};

const lesson = {
  type: 'active-lesson',
  id: 'al',
  title: 'Sort the shapes',
  minutes: 4,
  reason: 'Applying the rule to findings teaches it better than reading it.',
  intro: 'Sort, pick, order, then reveal.',
  case: 'A box of shapes.',
  fallback: 'Round things are circles; things with corners are polygons.',
  steps: [
    {
      kind: 'sort', id: 'st-sort', prompt: 'Which box?', why: 'Corners decide it.',
      bins: [{ id: 'bin-round', label: 'Round' }, { id: 'bin-corner', label: 'Corners' }],
      items: [{ id: 'it-circle', text: 'Circle', bin: 'bin-round', why: 'It has no corners.' }, { id: 'it-square', text: 'Square', bin: 'bin-corner', why: 'It has four corners.' }],
    },
    {
      kind: 'pick', id: 'st-pick', prompt: 'Which has three sides?', adds: 'A new shape arrives.', hint: 'Count the sides.', why: 'Three sides make a triangle.',
      options: [{ id: 'op-tri', text: 'Triangle', right: true }, { id: 'op-sq', text: 'Square', why: 'Four sides.' }],
    },
    { kind: 'order', id: 'st-order', prompt: 'Fewest sides first.', why: 'Count up.', items: [{ id: 'o-3', text: 'Triangle' }, { id: 'o-4', text: 'Square' }, { id: 'o-5', text: 'Pentagon' }] },
    { kind: 'reveal', id: 'st-reveal', prompt: 'How many sides has a hexagon?', why: 'Hex is six.', answer: 'Six.' },
  ],
} as const;
const withLesson = (edit: (l: Record<string, unknown>) => void = () => undefined) =>
  doc((d) => {
    const l = structuredClone(lesson) as unknown as Record<string, unknown>;
    edit(l);
    d.blocks.push(l as never);
  });
const steps = (l: Record<string, unknown>) => l.steps as Array<Record<string, unknown>>;

describe('active lesson block (ADR-0012)', () => {
  it('accepts a lesson of every step kind, and every step, box, option and item is a part', () => {
    expect(paths(withLesson())).toEqual([]);
    const parsed = TopicDocument.parse(withLesson());
    const b = parsed.blocks[2]!;
    expect(lessonPartIds(b as never)).toEqual(['st-sort', 'bin-round', 'bin-corner', 'it-circle', 'it-square', 'st-pick', 'op-tri', 'op-sq', 'st-order', 'o-3', 'o-4', 'o-5', 'st-reveal']);
    // A span can point at a box inside the lesson.
    const linked = doc((d) => {
      d.blocks.push(structuredClone(lesson) as never, { type: 'heading', id: 's2', level: 1, text: 'Two', minutes: 2 } as never, { type: 'text', id: 'b2', content: [{ text: 'see the round box', go: { block: 'al', part: 'bin-round' } }] } as never);
    });
    expect(paths(linked)).toEqual([]);
  });

  it('refuses a broken lesson: a box nobody uses, a finding in no box, not one right option, a wrong option with no reason, a repeated id', () => {
    expect(paths(withLesson((l) => (steps(l)[0]!.bins = [...(steps(l)[0]!.bins as object[]), { id: 'bin-empty', label: 'Empty' }])))).toEqual(['blocks.2.steps.0.bins: box "bin-empty" gets no finding; every box needs at least one']);
    expect(paths(withLesson((l) => ((steps(l)[0]!.items as Array<Record<string, unknown>>)[0]!.bin = 'bin-x')))).toContain('blocks.2.steps.0.items.0.bin: no box "bin-x" in this step');
    expect(paths(withLesson((l) => ((steps(l)[1]!.options as Array<Record<string, unknown>>)[1]!.right = true)))).toEqual(['blocks.2.steps.1.options: a pick step has exactly one right option; this one has 2']);
    expect(paths(withLesson((l) => delete (steps(l)[1]!.options as Array<Record<string, unknown>>)[1]!.why))).toEqual(['blocks.2.steps.1.options.1.why: say why this option is wrong; the doctor sees it when they pick it']);
    expect(paths(withLesson((l) => (steps(l)[3]!.id = 'st-sort')))).toEqual(['blocks.2.steps.3.id: part id "st-sort" is used more than once in this lesson']);
    expect(paths(withLesson((l) => (steps(l)[0]!.kind = 'drag')))).not.toEqual([]);
    expect(paths(withLesson((l) => ((steps(l)[2]!.items as Array<Record<string, unknown>>)[1]!.text = 'triangle ')))).toEqual([
      'blocks.2.steps.2.items.1: "triangle " appears twice in this step; a doctor cannot tell them apart',
    ]);
    expect(paths(withLesson((l) => delete (steps(l)[0]!.items as Array<Record<string, unknown>>)[0]!.why))).not.toEqual([]);
  });

  it('a lesson follows its reading and closes its section', () => {
    const first = doc((d) => d.blocks.splice(1, 0, structuredClone(lesson) as never));
    expect(paths(first)).toContain('blocks.1: a lesson comes after the reading it practises, never first in a section');
    const middle = doc((d) => d.blocks.push(structuredClone(lesson) as never, { type: 'text', id: 'b2', content: 'More.' } as never));
    expect(paths(middle)).toEqual(["blocks.2: a lesson closes its section; move it after the section's reading (only its questions may follow)"]);
  });

  it('a learner build that meets a step kind it does not know keeps the lesson as text only', () => {
    const later = { ...structuredClone(lesson), steps: [{ kind: 'hotspot', id: 'x', prompt: 'Tap it', why: 'Here.', spots: [] }] };
    const read = ReadBlock.parse(later) as { type: string; steps: unknown[]; fallback: unknown };
    expect(read.type).toBe('active-lesson');
    expect(read.steps).toEqual([]);
    expect(read.fallback).toEqual([{ text: lesson.fallback }]);
  });
});

describe('authoring tuning (ADR-0012 §1a)', () => {
  const tuning = AuthoringTuning.parse(JSON.parse(readFileSync(new URL('../../../content/tuning.json', import.meta.url), 'utf8')));
  it('content/tuning.json parses, and a topic outside it is advice, not an error', () => {
    const d = TopicDocument.parse(withLesson((l) => (l.steps = (l.steps as unknown[]).slice(0, 2))));
    expect(tuningAdvice(d, tuning)).toEqual(['lesson "al" has 2 steps; the tuning says 3–5', 'section "s1" makes 0 card(s); the tuning says 1–5']);
    expect(tuningAdvice(d, { ...tuning, stepsPerLesson: { min: 1, max: 5 }, cardsPerSection: { min: 0, max: 5 } })).toEqual([]);
    expect(AuthoringTuning.safeParse({ ...tuning, lessonsPerTopic: { min: 2, max: 1 } }).success).toBe(false);
    // A lesson planned as a slot counts as a lesson; a case step's question counts as a question.
    const planned = {
      blocks: [
        { id: 's1', type: 'heading', level: 1 },
        { id: 'c1', type: 'case', steps: [{ questionId: 'q1' }, { questionId: 'q2' }, {}] },
        { id: 'm1', type: 'media-slot', wants: 'active-lesson' },
      ],
      cards: [{ sourceBlockId: 'c1' }],
    };
    expect(tuningAdvice(planned, { ...tuning, lessonsPerTopic: { min: 0, max: 0 }, questionsPerSection: { min: 0, max: 1 } })).toEqual([
      '1 active lesson(s), written or planned; the tuning says 0 per topic',
      'section "s1" asks 2 question(s); the tuning says 0–1',
    ]);
  });
  it('counts pictures, videos and whole video minutes, written or planned', () => {
    const d = {
      blocks: [
        { id: 's1', type: 'heading', level: 1 },
        { id: 'i1', type: 'image' },
        { id: 'i2', type: 'labelled-image' },
        { id: 'm1', type: 'media-slot', wants: 'image' },
        { id: 'v1', type: 'video', durationSec: 148 },
        { id: 'm2', type: 'media-slot', wants: 'video' },
      ],
      cards: [{ sourceBlockId: 'i2' }],
    };
    const t = { ...tuning, picturesPerTopic: { min: 0, max: 2 }, videosPerTopic: { min: 0, max: 1 }, videoMinutesPerTopic: { min: 0, max: 2 } };
    expect(tuningAdvice(d, t)).toEqual([
      '3 picture(s), written or planned; the tuning says 0–2 per topic',
      '2 video(s), written or planned; the tuning says 0–1 per topic',
      '3 min of video (whole lengths); the tuning says 0–2 per topic',
    ]);
    expect(tuningAdvice(d, { ...t, picturesPerTopic: { min: 0, max: 6 }, videosPerTopic: { min: 0, max: 2 }, videoMinutesPerTopic: { min: 0, max: 5 } })).toEqual([]);
  });
});
