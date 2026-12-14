import { Inject, Injectable } from '@nestjs/common';
import { WEEKS_SAY_PER_DAY, type SayWeeksBody, type WeeksSaid, type WeeksSaidResponse, type WeeksSayChoice, type WeeksSettings, type WeeksSettingsBody } from '@skillrx/contracts';
import type { z } from 'zod';
import { log } from '../../../platform/log';
import { AiService } from '../../ai';
import { MinuteWindow } from '../domain/minute-window';
import { settingsOf } from '../domain/weeks';
import { previewOf, type PreviewWorld } from '../domain/weeks-preview';
import { daysLabel, runsOfDates } from '../domain/weeks-preview-words';
import { keysOf, readSay, runsInWindow, SAY_SYSTEM, sayPrompt, type SayRead, type SayWorld } from '../domain/weeks-say';
import { askLine, BUSY_NOTE, busyLine, cannotLine, firstOffer, goalLine, UNAVAILABLE_LINE, yearOf } from '../domain/weeks-say-words';
import { optionsOf } from '../domain/weeks-view';
import { PLAN_SAYS, type PlanSays } from '../repository/plan-says';
import { TasterService } from './taster.service';
import { WeeksPreviewService } from './weeks-preview.service';
import { SayReplySchema } from './weeks-say.schema';

/** A doctor's requests in one minute, in this process; the day's count (in the database) holds across replicas. */
export const SAY_PER_MINUTE = 6;
/** The board's "Rx is working (up to 8 s)". */
const SAY_TIMEOUT_MS = 8000;
/** The reply is a few hundred tokens of JSON; the rest is room for a thinking model. */
const SAY_MAX_OUTPUT_TOKENS = 2048;
const UNAVAILABLE: WeeksSaid = { kind: 'unavailable', line: UNAVAILABLE_LINE };

type Body = z.output<typeof SayWeeksBody>;

/**
 * Plan with Rx, said or typed (ADR-0018; spine step 14's neighbour): reads what the doctor typed into a proposal
 * for "Your weeks" and answers its preview, or the one thing that is missing. Rx only proposes: nothing here writes
 * the plan. One model call, whose reply holds dates, minutes and keys only; every sentence is built here. What she
 * typed is never stored or logged.
 */
@Injectable()
export class WeeksSayService {
  private readonly minute = new MinuteWindow(SAY_PER_MINUTE);

  constructor(
    @Inject(WeeksPreviewService) private readonly previews: WeeksPreviewService,
    @Inject(AiService) private readonly ai: AiService,
    @Inject(PLAN_SAYS) private readonly says: PlanSays,
    @Inject(TasterService) private readonly taster: TasterService,
  ) {}

  async say(doctorId: string, body: Body, now = new Date()): Promise<WeeksSaidResponse> {
    const { world, order, dailyMinutes } = await this.previews.world(doctorId, now);
    const c = world.context;
    const done = (said: WeeksSaid, more: Record<string, unknown> = {}): WeeksSaidResponse => {
      log.info('PLAN_RX_RESULT', 'Rx read what a doctor typed about their weeks', { kind: said.kind, ...more });
      return { said };
    };
    // Nothing is counted for a request no model will read.
    if (!this.ai.available) return done(UNAVAILABLE, { code: 'AI_NOT_CONFIGURED' });
    if (!this.minute.take(doctorId, now.getTime())) return done({ kind: 'busy', today: false, line: busyLine(false), note: BUSY_NOTE, retryAfterSeconds: 60 }, { limit: 'minute' });
    if (!(await this.says.take(doctorId, c.today, WEEKS_SAY_PER_DAY))) return done({ kind: 'busy', today: true, line: busyLine(true), note: BUSY_NOTE, retryAfterSeconds: 3600 }, { limit: 'day' });

    const inOrder = [...world.topics].sort((a, b) => (order.get(a.slug) ?? 0) - (order.get(b.slug) ?? 0));
    const options = optionsOf({ context: c, dailyMinutes, freeMinutesPerDay: c.freeMinutesPerDay, firstMock: world.firstMock, topics: inOrder, tasterSlug: this.taster.slug() });
    const w: SayWorld = { today: c.today, from: options.from, to: options.to, exam: world.exam, firstMock: world.firstMock, dailyMinutes: c.dailyMinutes, baseline: this.baseline(body.draft, world, options), parts: options.parts, topics: options.topics };
    const keys = keysOf(w);
    const reply = await this.ai.structured({ purpose: 'plan.rx', system: SAY_SYSTEM, prompt: sayPrompt(w, keys, body.text, body.turns ?? []), schema: SayReplySchema, maxOutputTokens: SAY_MAX_OUTPUT_TOKENS, timeoutMs: SAY_TIMEOUT_MS, effort: 'low' });
    if (!reply.ok) return done(UNAVAILABLE, { code: reply.code });
    const read = readSay(reply.value, w, keys);
    return done(this.answer(read, world, w), { read: read.kind, latencyMs: reply.latencyMs, ...('reason' in read ? { reason: read.reason } : {}), ...('missing' in read ? { missing: read.missing } : {}), ...('field' in read ? { field: read.field } : {}) });
  }

  /**
   * The plan to change: the proposal on screen while it could still be applied, else the settings kept. A proposal
   * that waits on a subscription is still what she sees, so "also Friday off" adds to it and the answer says again
   * that it needs one.
   */
  private baseline(draft: Body['draft'], world: PreviewWorld, window: { from: string; to: string }): WeeksSettings {
    const kept = settingsOf(world.kept, world.context);
    if (!draft) return kept;
    const seen = previewOf({ settings: draft, step: 'final', days: null, occasion: null }, world);
    if (!seen.ok) return kept;
    return seen.preview.reason === 'needsSubscription' ? { days: runsInWindow(draft, window), first: draft.first } : seen.preview.settings;
  }

  private answer(read: SayRead, world: PreviewWorld, w: SayWorld): WeeksSaid {
    if (read.kind === 'unreadable') return UNAVAILABLE;
    if (read.kind === 'goal') {
      const year = read.month === null ? null : (read.year ?? yearOf(read.month, w.today));
      return { kind: 'goal', field: read.field, line: goalLine(read.field, read.month, year), month: read.month, year };
    }
    if (read.kind === 'cannot') {
      const first = read.part?.first ?? null;
      const offers: WeeksSayChoice[] = first && read.part ? [{ label: firstOffer(read.part.label), settings: { days: w.baseline.days, first }, occasion: null }] : [];
      return { kind: 'cannot', reason: read.reason, line: cannotLine(read.reason, w, read.part?.label ?? null), offers };
    }
    if (read.kind === 'ask') {
      if (read.missing === 'minutes') return { kind: 'ask', missing: 'minutes', line: askLine('minutes', read.occasion, read.dates.length), choices: [], days: read.days.map(({ from, to }) => ({ from, to })), minutes: null, occasion: read.occasion };
      const choices = read.guesses.map((g): WeeksSayChoice => ({ label: daysLabel(g.dates), settings: { days: runsOfBody(g.body), first: g.body.first }, occasion: read.occasion }));
      return { kind: 'ask', missing: 'days', line: askLine('days', read.occasion, 0), choices, days: [], minutes: read.minutes, occasion: read.occasion };
    }
    const proposal: WeeksSettings = { days: runsOfBody(read.body), first: read.body.first };
    const seen = previewOf({ settings: read.body, step: 'final', days: read.those.length ? runsOfDates(read.those) : null, occasion: read.occasion }, world);
    if (!seen.ok) {
      // What she asked to read first is read already, or gone from her book: the write's own words say so.
      if (seen.code === 'WEEKS_STALE') return { kind: 'cannot', reason: 'other', line: seen.message, offers: [] };
      log.warn('PLAN_RX_UNREADABLE', 'a proposal Rx read was refused by the preview', { code: seen.code });
      return UNAVAILABLE;
    }
    // With `needsSubscription` the preview's settings are the kept ones: the proposal goes out, for after she subscribes.
    return { kind: 'preview', settings: seen.preview.reason === 'needsSubscription' ? proposal : seen.preview.settings, occasion: read.occasion, preview: seen.preview };
  }
}

/** A body the reader built holds runs only. */
const runsOfBody = (body: WeeksSettingsBody): WeeksSettings['days'] => body.days.flatMap((d) => ('from' in d ? [d] : [{ from: d.date, to: d.date, minutes: d.minutes }]));
