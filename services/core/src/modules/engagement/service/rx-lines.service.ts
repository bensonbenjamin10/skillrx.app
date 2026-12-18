import { Inject, Injectable } from '@nestjs/common';
import { z } from 'zod';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { AiService } from '../../ai';
import { checkTemplate, type LineFacts, type LineKind, lineOf, pick, type Shape, shapeKey, shapeOf } from '../domain/line';

/** How many templates the model is asked for per shape; the checker keeps the good ones. */
const ASKED = 6;
/** A shape's templates are written once a reading day per process; a failed ask is tried again after this long. */
const RETRY_MS = 10 * 60_000;
/** The tick waits at most this long for a shape's templates (the fixed words go out after it). */
export const LINE_TIMEOUT_MS = 8_000;
/** Entries kept before the oldest days are let go (a few zones' days × a few shapes). */
const CACHE_MAX = 200;

/** The cache's mark for an ask that failed or kept nothing. */
/** The cache's mark for an ask that failed or kept nothing. */
const EMPTY: Promise<string[]> = Promise.resolve([]);

const Templates = z.object({ lines: z.array(z.string().max(400)).min(1).max(12) });

export const LINE_SYSTEM = [
  'You write the one line of a push notification from Rx, a calm study companion for doctors in India.',
  'Write templates, not finished lines: each fact is a slot in braces that the server fills, and you never write a number, a name, a topic or a time yourself.',
  'Tone: warm, brief, plain words, like a kind senior colleague. No guilt, no pressure, no fear, no exclamation marks, no questions, no emoji.',
  'Never mention exams, ranks, scores, the plan, being behind, missing days or losing anything. Never claim anything the slots do not say.',
  'Each template is one sentence or two short ones, at most 100 characters before the slots are filled.',
].join('\n');

const SLOT_HELP: Record<string, string> = {
  name: '{name}: how to greet her, e.g. "Dr Asha"',
  topic: '{topic}: the title of today\'s note, e.g. "Diabetic ketoacidosis"',
  time: '{time}: the note\'s reading time, e.g. "14 min"',
  cards: '{cards}: recall cards waiting, e.g. "6 cards"',
  streak: '{streak}: her run of reading days, e.g. "9-day streak"',
};

/** The ask for one shape: which slots exist, which must appear, and what the push is for. */
export function linePrompt(s: Shape): string {
  const slots = [s.name && 'name', s.topic && 'topic', s.topic && 'time', s.cards && 'cards', s.streak && 'streak'].filter((x): x is string => !!x);
  const must = [s.topic && '{topic}', s.topic && '{time}', s.cards && '{cards}'].filter(Boolean).join(', ');
  const why =
    s.kind === 'comeback'
      ? 'She has not opened SkillRx for a few days. Welcome her back gently and name one small step for today.'
      : 'It is her daily reminder at the time she chose. Invite her to today\'s reading.';
  return [
    why,
    `Slots you may use, each at most once:\n${slots.map((k) => `- ${SLOT_HELP[k]}`).join('\n')}`,
    must ? `Every template must use: ${must}.` : '',
    `Write ${ASKED} different templates as {"lines": [...]}.`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

/**
 * Rx's line for a nudge (R1-214, ADR-0030), through the ai context's AiService. The model writes a few templates for
 * each kind of day (the shape: which facts she has, never their values) once a reading day; the server checks them
 * and fills her facts. Any failure, a refused template or a line too long gives null, and the fixed words go out.
 * The model never sees a doctor's name, topic or numbers.
 */
@Injectable()
export class RxLines {
  private readonly cache = new Map<string, { at: number; templates: Promise<string[]> }>();

  constructor(
    @Inject(AiService) private readonly ai: AiService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  /** Her line for `kind` on reading day `day`, or null (the fixed words). */
  async lineFor(kind: LineKind, facts: LineFacts, doctorId: string, day: string, now = Date.now()): Promise<string | null> {
    if (!this.env.NUDGE_AI_LINES || !this.ai.available) return null;
    const shape = shapeOf(kind, facts);
    const templates = await this.templates(shape, day, now);
    const t = pick(templates, `${doctorId}|${day}`);
    return t ? lineOf(t, facts) : null;
  }

  private templates(s: Shape, day: string, now: number): Promise<string[]> {
    const key = `${day}|${shapeKey(s)}`;
    const hit = this.cache.get(key);
    if (hit && (now - hit.at < RETRY_MS || hit.templates !== EMPTY)) return hit.templates;
    if (this.cache.size >= CACHE_MAX) for (const k of this.cache.keys()) if (!k.startsWith(`${day}|`)) this.cache.delete(k);
    const templates = this.ask(s).then((t) => {
      // A failed or wholly refused ask is tried again after RETRY_MS, not on every doctor's reminder.
      if (!t.length) this.cache.set(key, { at: now, templates: EMPTY });
      return t;
    });
    this.cache.set(key, { at: now, templates });
    return templates;
  }

  private async ask(s: Shape): Promise<string[]> {
    const reply = await this.ai.structured({
      purpose: `nudge.line.${s.kind}`,
      system: LINE_SYSTEM,
      prompt: linePrompt(s),
      schema: Templates,
      maxOutputTokens: 2048,
      timeoutMs: LINE_TIMEOUT_MS,
      effort: 'low',
    });
    if (!reply.ok) return [];
    const kept = reply.value.lines.map((l) => l.trim()).filter((l) => checkTemplate(l, s));
    log.info('NUDGE_LINES_WRITTEN', 'templates for a kind of day', { shape: shapeKey(s), asked: reply.value.lines.length, kept: kept.length });
    return kept;
  }
}
