import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { z } from 'zod';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { AiService } from '../../ai';
import { checkTemplate, type LineFacts, type LineKind, lineOf, pick, type Shape, shapeKey, shapeOf, WORDS } from '../domain/line';

/** How many templates the model is asked for per shape; the checker keeps the good ones. */
const ASKED = 8;
/** A shape whose ask failed or kept nothing is asked again after this long. */
const RETRY_MS = 30 * 60_000;
/** One ask's longest wait. Never inside the tick: asks run in the background (PR R1-214 review M2). */
export const LINE_TIMEOUT_MS = 20_000;
/** Asks in flight at once while a day's templates are written. */
const PARALLEL = 2;

/** Every kind of day: reminder or comeback, with or without a name, a topic, cards and a streak. */
export const SHAPES: readonly Shape[] = (['reminder', 'comeback'] as const).flatMap((kind) =>
  Array.from({ length: 16 }, (_, n) => ({ kind, name: !!(n & 1), topic: !!(n & 2), cards: !!(n & 4), streak: !!(n & 8) })).filter((s) => s.topic || s.cards),
);

const Templates = z.object({ lines: z.array(z.string().max(400)).min(1).max(16) });

export const LINE_SYSTEM = [
  'You write the one line of a push notification from Rx, a calm study companion for doctors.',
  'Write templates, not finished lines: each fact is a slot in braces that the server fills. Never write a number, a name, a topic, a time or a count yourself.',
  `Use ONLY these words, besides the slots: ${[...WORDS].join(', ')}.`,
  'Use only letters, spaces, commas, full stops, colons, brackets and hyphens. No exclamation marks, no questions, no emoji, no dashes other than a hyphen.',
  'Tone: warm, brief, like a kind senior colleague. Say nothing about days away, what she did or did not do, or anything a slot does not say.',
  'Each template is one sentence or two short ones, at most 100 characters before the slots are filled.',
].join('\n');

const SLOT_HELP: Record<string, string> = {
  name: '{name}: the greeting, already with the title, e.g. "Dr Asha" (never write Dr yourself)',
  topic: '{topic}: the title of today\'s note',
  time: '{time}: the note\'s reading time, already with its unit, e.g. "14 min" (never add minutes or min)',
  cards: '{cards}: recall cards waiting, already with the word, e.g. "6 cards" or "1 card" (never add cards; no verb right after it)',
  streak: '{streak}: her run of reading days, already with the words, e.g. "9-day streak" (never add days or streak)',
};

/** The ask for one shape: which slots exist, which must appear, and what the push is for. */
export function linePrompt(s: Shape): string {
  const slots = [s.name && 'name', s.topic && 'topic', s.topic && 'time', s.cards && 'cards', s.streak && 'streak'].filter((x): x is string => !!x);
  const must = [s.topic && '{topic}', s.topic && '{time}', s.cards && '{cards}'].filter(Boolean).join(', ');
  const why =
    s.kind === 'comeback'
      ? 'A gentle invitation to one small step of reading today. Do not mention any time away.'
      : 'Her daily reminder, at the time she chose: invite her to today\'s reading.';
  return [why, `Slots you may use, each at most once:\n${slots.map((k) => `- ${SLOT_HELP[k]}`).join('\n')}`, must ? `Every template must use: ${must}.` : '', `Write ${ASKED} different templates as {"lines": [...]}.`]
    .filter(Boolean)
    .join('\n\n');
}

/** A template's short id in the logs, so a line a doctor saw can be traced to its words. */
export const templateId = (t: string): string => createHash('sha256').update(t).digest('hex').slice(0, 10);

interface Entry {
  /** The checked templates; null while the ask runs. */
  templates: string[] | null;
  at: number;
}

/** Rx's line and the template it came from, for the send's log. */
export interface RxLine {
  line: string;
  template: string;
}

/**
 * Rx's line for a nudge (R1-214, ADR-0030), through the ai context's AiService. The model writes a few templates for
 * each kind of day (the shape: which facts she has, never their values) once a UTC day per process, in the
 * background (`warm`, called by each tick, never awaited); the server checks them and fills her facts. The tick only
 * reads what is written: a shape not written yet, a failure, a refused template or a line too long gives null, and
 * the fixed words go out. `NUDGE_AI_LINES` `shadow` (the default) writes and logs the templates but sends the fixed
 * words; `on` sends the lines; `off` asks nothing. The model never sees a doctor.
 */
@Injectable()
export class RxLines {
  private readonly cache = new Map<string, Entry>();
  private warming: Promise<void> | null = null;

  constructor(
    @Inject(AiService) private readonly ai: AiService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  private get asking(): boolean {
    return this.env.NUDGE_AI_LINES !== 'off' && this.ai.available;
  }

  /** Writes today's templates for every shape not written yet, in the background. Returns at once. */
  warm(now = Date.now()): void {
    if (!this.asking || this.warming) return;
    const day = new Date(now).toISOString().slice(0, 10);
    for (const k of this.cache.keys()) if (!k.startsWith(`${day}|`)) this.cache.delete(k);
    const due = SHAPES.filter((s) => {
      const e = this.cache.get(`${day}|${shapeKey(s)}`);
      return !e || (e.templates !== null && !e.templates.length && now - e.at >= RETRY_MS);
    });
    if (!due.length) return;
    for (const s of due) this.cache.set(`${day}|${shapeKey(s)}`, { templates: null, at: now });
    const run = async () => {
      for (let n = 0; n < due.length; n += PARALLEL)
        await Promise.all(
          due.slice(n, n + PARALLEL).map(async (s) => {
            this.cache.set(`${day}|${shapeKey(s)}`, { templates: await this.ask(s), at: now });
          }),
        );
    };
    this.warming = run()
      .catch((e: unknown) => log.error('NUDGE_LINES_FAILED', e instanceof Error ? e.message : String(e)))
      .finally(() => {
        this.warming = null;
      });
  }

  /** The background writing, for tests and shutdown. */
  settled(): Promise<void> {
    return this.warming ?? Promise.resolve();
  }

  /** Her line for `kind` on reading day `day` when lines are on and today's templates are written; else null. */
  lineFor(kind: LineKind, facts: LineFacts, doctorId: string, day: string, now = Date.now()): RxLine | null {
    if (this.env.NUDGE_AI_LINES !== 'on' || !this.asking) return null;
    const templates = this.cache.get(`${new Date(now).toISOString().slice(0, 10)}|${shapeKey(shapeOf(kind, facts))}`)?.templates;
    const t = templates ? pick(templates, `${doctorId}|${day}`) : undefined;
    const line = t ? lineOf(t, facts) : null;
    return t && line ? { line, template: templateId(t) } : null;
  }

  /** The checked templates for one shape; [] on any failure. Every template is logged with its words (no doctor in them). */
  private async ask(s: Shape): Promise<string[]> {
    try {
      const reply = await this.ai.structured({ purpose: `nudge.line.${s.kind}`, system: LINE_SYSTEM, prompt: linePrompt(s), schema: Templates, maxOutputTokens: 2048, timeoutMs: LINE_TIMEOUT_MS, effort: 'low' });
      if (!reply.ok) return [];
      const lines = reply.value.lines.map((l) => l.trim());
      const kept = lines.filter((l) => checkTemplate(l, s));
      for (const l of lines) log.info('NUDGE_LINE_TEMPLATE', l, { shape: shapeKey(s), template: templateId(l), kept: kept.includes(l) });
      log.info('NUDGE_LINES_WRITTEN', 'templates for a kind of day', { shape: shapeKey(s), asked: lines.length, kept: kept.length });
      return kept;
    } catch (e) {
      log.error('NUDGE_LINES_FAILED', e instanceof Error ? e.message : String(e), { shape: shapeKey(s) });
      return [];
    }
  }
}
