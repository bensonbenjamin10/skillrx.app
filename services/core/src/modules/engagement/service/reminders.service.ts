import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { isTimeZone } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { runWithTrace } from '../../../platform/trace';
import { DirectoryService } from '../../identity';
import { type DeliveryOutcome, ReminderDeliveryService } from '../../messaging';
import { ReminderAudienceService, type ReminderSubscriber, TodayService } from '../../path';
import { reminderStopped } from '../domain/away';
import { type DayWork, salutation, whatsappVariables, workOf } from '../domain/message';
import { type Nudge, nudgeOf } from '../domain/nudge';
import { AWAY, NOTHING_TO_DO, settle, type Settlement } from '../domain/outcome';
import { planDue, windowTimes } from '../domain/schedule';
import { pairKey, REMINDER_LOG, type ReminderLog } from '../repository/reminders';
import { NudgeGate } from './nudge-gate.service';
import { ReceiptStamps } from './receipt-stamps.service';
import { RxLines } from './rx-lines.service';
import { StudiedStamps } from './studied.service';
import { WhatsAppRepliesService } from './whatsapp-replies.service';

/**
 * At most this many reminders per tick; the rest wait for the next minute (the late window is two hours). Sized for the
 * cluster at the picker's quick picks (most doctors choose 9 pm in India): a chunk of 100 is one claim statement, about
 * 25 rounds of 4 Today reads and one push batch, around a second or two without WhatsApp, so 3000 fits the tick's time
 * budget on push. WhatsApp's per-message calls are slower; the budget, not this cap, then ends the tick early.
 */
export const MAX_PER_TICK = 3000;
/** Reminders claimed (one statement) and sent together: one push batch, then the WhatsApp sends. */
const CHUNK = 100;
/** Doctors whose Today is read, or WhatsApp messages sent, at once (small: the pool also serves requests). */
const PARALLEL = 4;
/** No new chunk starts after this long into a tick, so a tick ends inside its minute and the lock's idle limit. */
export const TICK_BUDGET_MS = 45_000;
/**
 * A row still `claimed` (never `sending`) this long after its claim belongs to a process that died before any vendor:
 * a later tick claims it again, inside the late window (ADR-0006). Far above any chunk's claim-to-send time.
 */
export const STALE_CLAIM_MS = 5 * 60_000;
/** A push body longer than this is cut on a phone: Rx's line (with a win in front) goes only when it fits. */
const PUSH_BODY_MAX = 178;

interface Due {
  sub: ReminderSubscriber;
  readingDay: string;
  dueAt: Date;
}
interface Ready {
  id: string;
  sub: ReminderSubscriber;
  /** The day's nudge (R1-213): the reminder, the comeback push or a win alone. */
  nudge: Nudge;
  /** The id of the template Rx's line came from (R1-214); null: the fixed words. */
  template: string | null;
  work: DayWork | null;
  name: string | null;
  phone: string | null;
}

/** What one tick did, for the log and the tests. `locked`: another process held the tick. */
export interface TickReport {
  locked: boolean;
  due: number;
  claimed: number;
  sent: number;
  failed: number;
  skipped: number;
}

/** Runs `fn` over `items`, `limit` at a time, keeping order. */
async function mapLimit<T, R>(items: readonly T[], limit: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]!);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

/**
 * Rx's daily reminder (spine step 9 → 10, R1-13; ADR-0006) and the nudges that share its one message a day (R1-213,
 * D-97). Each tick finds the doctors whose reminder time has come in their own zone on their reading day (up to two
 * hours late), claims each one's day before calling any vendor, reads their real Today and yesterday's win, and sends
 * the day's one nudge (`nudgeOf`): the reminder on the channels they chose, a win leading its push; on day 3 or 7 away
 * the comeback push instead; with nothing to do, a win alone; otherwise nothing. Engagement decides what and when;
 * messaging delivers.
 */
@Injectable()
export class RemindersService {
  constructor(
    @Inject(REMINDER_LOG) private readonly store: ReminderLog,
    @Inject(ReminderAudienceService) private readonly audience: ReminderAudienceService,
    @Inject(TodayService) private readonly today: TodayService,
    @Inject(DirectoryService) private readonly directory: DirectoryService,
    @Inject(ReminderDeliveryService) private readonly delivery: ReminderDeliveryService,
    @Inject(NudgeGate) private readonly gate: NudgeGate,
    @Inject(StudiedStamps) private readonly studied: StudiedStamps,
    @Inject(ReceiptStamps) private readonly receipts: ReceiptStamps,
    @Inject(WhatsAppRepliesService) private readonly replies: WhatsAppRepliesService,
    @Inject(RxLines) private readonly lines: RxLines,
    @Inject(ENV) private readonly env: Env,
  ) {}

  /** The link the reminder opens on the web (and in WhatsApp): the learner web's Today. */
  private get webLink(): string {
    return `${(this.env.LEARNER_WEB_URL ?? 'http://localhost:8081').replace(/\/+$/, '')}/today`;
  }

  /**
   * One tick at `now`, under the scheduler's lock and its own trace id. `stop` (shutdown) ends it between chunks: what
   * was claimed is sent, nothing new starts.
   */
  tick(now = new Date(), stop?: AbortSignal): Promise<TickReport> {
    return runWithTrace(`reminders-${randomUUID()}`, async () => {
      const report: TickReport = { locked: false, due: 0, claimed: 0, sent: 0, failed: 0, skipped: 0 };
      const ran = await this.store.withTickLock(() => this.run(now, report, stop));
      if (!ran) report.locked = true;
      else if (report.claimed) log.info('REMINDER_TICK', 'reminders sent this minute', { ...report });
      return report;
    });
  }

  private async run(now: Date, report: TickReport, stop?: AbortSignal): Promise<void> {
    const started = Date.now();
    // Today's templates for Rx's line are written in the background; this tick never waits for them (R1-214).
    this.lines.warm();
    const staleBefore = new Date(now.getTime() - STALE_CLAIM_MS);
    // A doctor who asked to delete their account gets nothing while the request stands (R1-43): dropped before
    // anything is claimed, so that a Keep later the same day still gets that day's reminder.
    const found = await this.findDue(now);
    const closing = await this.directory.closingAmong([...new Set(found.map((d) => d.sub.doctorId))]);
    // A reminder due inside the doctor's pause is not claimed either (R1-211), so Resume inside the window still sends.
    const due = await this.gate.unpaused(
      found.filter((d) => !closing.has(d.sub.doctorId)),
      (d) => d.sub.doctorId,
    );
    const handled = await this.store.handled(due.map((d) => ({ doctorId: d.sub.doctorId, readingDay: d.readingDay })), staleBefore);
    const todo = due.filter((d) => !handled.has(pairKey(d.sub.doctorId, d.readingDay))).sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime());
    report.due = todo.length;
    const batch = todo.slice(0, MAX_PER_TICK);
    let done = 0;
    for (; done < batch.length; done += CHUNK) {
      if (stop?.aborted || Date.now() - started > TICK_BUDGET_MS) break;
      await this.sendChunk(batch.slice(done, done + CHUNK), now, staleBefore, report);
    }
    // "Studied within 6 hours" is stamped while each message's window is open (R1-211); never fails the tick.
    await this.studied.sweep(now);
    // What the providers said became of each message (Expo receipts, Twilio callbacks); never fails the tick.
    await this.receipts.sweep(now);
    const left = todo.length - Math.min(done, batch.length);
    // Error level: a backlog means doctors get their reminder late (up to two hours), the signal to add a worker.
    if (left > 0)
      log.error('REMINDER_BACKLOG', 'more reminders are due than this tick sent; the rest wait for the next minute', {
        due: todo.length,
        attempted: Math.min(done, batch.length),
        left,
        max: MAX_PER_TICK,
        elapsedMs: Date.now() - started,
        stopped: stop?.aborted ?? false,
      });
  }

  /**
   * Every doctor whose reminder is due at `now`, by zone: the zone's wall-clock times over the window (with any it
   * skipped), then the exact rule once per distinct time (`planDue`), not per doctor.
   */
  private async findDue(now: Date): Promise<Due[]> {
    const out: Due[] = [];
    for (const zone of await this.audience.zones()) {
      if (!isTimeZone(zone)) continue;
      out.push(...planDue(now, zone, await this.audience.at(zone, windowTimes(now, zone))));
    }
    return out;
  }

  private async sendChunk(chunk: readonly Due[], now: Date, staleBefore: Date, report: TickReport): Promise<void> {
    const ids = await this.store.claim(
      chunk.map((d) => ({ doctorId: d.sub.doctorId, readingDay: d.readingDay, dueAt: d.dueAt })),
      now,
      staleBefore,
    );
    const mine = chunk.flatMap((d) => {
      const id = ids.get(pairKey(d.sub.doctorId, d.readingDay));
      return id ? [{ ...d, id }] : [];
    });
    report.claimed += mine.length;
    const settled = (s: Settlement) => {
      report[s.status] += 1;
    };
    // Days away (R1-213): more than 7 and the reminder has stopped until she opens the app (R1-211), the day recorded
    // as skipped; day 3 or 7 and the comeback push goes instead. A failure here never stops the tick: nobody is treated
    // as away (a reminder too many beats none at all).
    // Her comeback and wins switches, and STOP (no WhatsApp reminder until START, R1-212), read once for the chunk. A
    // failure here fails the tick, as before: a doctor who replied STOP is never sent WhatsApp on a guess.
    const settings = await this.gate.settingsOf(mine.map((c) => c.sub.doctorId));
    const away = await this.gate
      .awayDays(
        mine.map((c) => ({ doctorId: c.sub.doctorId, timezone: c.sub.timezone, readingDay: c.readingDay, dueAt: c.dueAt, setAt: c.sub.setAt })),
        settings,
      )
      .catch((e: unknown) => {
        log.error('NUDGE_AWAY_FAILED', e instanceof Error ? e.message : String(e), { doctors: mine.length });
        return new Map<string, number>();
      });
    const gone = (c: (typeof mine)[number]) => reminderStopped(away.get(c.sub.doctorId) ?? 0);
    const claimed = mine.filter((c) => !gone(c));
    // Comeback and wins go only to a phone push reaches (review M1); a failure reads as none (the reminder then goes).
    const reachable = await this.delivery.reachableByPush(claimed.filter((c) => c.sub.push).map((c) => c.sub.doctorId)).catch(() => new Set<string>());
    await mapLimit(mine.filter(gone), PARALLEL, async (c) => {
      await this.store.settle(c.id, AWAY, now);
      settled(AWAY);
    });
    const prepared = await mapLimit(claimed, PARALLEL, async (c): Promise<Ready | null> => {
      try {
        const nothing = async () => {
          await this.store.settle(c.id, NOTHING_TO_DO, now);
          settled(NOTHING_TO_DO);
          return null;
        };
        const { today, win } = await this.today.forNudge(c.sub.doctorId, c.readingDay, now);
        const work = workOf(today);
        if (!work && !win) return nothing();
        const contact = await this.directory.contactOf(c.sub.doctorId);
        const name = salutation(contact?.firstName ?? null);
        const s = settings.get(c.sub.doctorId)!;
        const input = {
          away: away.get(c.sub.doctorId) ?? 0,
          work,
          win,
          next: today?.next?.title ?? null,
          comeback: s.comeback,
          wins: s.wins,
          push: c.sub.push,
          reachable: reachable.has(c.sub.doctorId),
          whatsapp: c.sub.whatsapp && !s.whatsappStopped,
          name,
        };
        let nudge = nudgeOf(input);
        if (!nudge) return nothing();
        // Rx's line (R1-214, ADR-0030) for the reminder's or comeback's push, from templates already written (never
        // waited for); none: the fixed words. A streak win already says the streak, so the line does not.
        let template: string | null = null;
        if (nudge.push && nudge.kind !== 'win') {
          const streak = win?.kind === 'streak' ? 0 : (today?.week.streak ?? 0);
          const rx = this.lines.lineFor(nudge.kind, { name, topic: work?.topic ?? null, cards: work?.cards ?? 0, streak }, c.sub.doctorId, c.readingDay);
          const withLine = rx ? nudgeOf({ ...input, line: rx.line }) : null;
          if (rx && withLine?.push && withLine.push.body.length <= PUSH_BODY_MAX) [nudge, template] = [withLine, rx.template];
        }
        return { id: c.id, sub: c.sub, nudge, template, work, name, phone: contact?.phone ?? null };
      } catch (e) {
        log.error('REMINDER_PREPARE_FAILED', e instanceof Error ? e.message : String(e), { doctorId: c.sub.doctorId });
        const s: Settlement = { status: 'failed', code: 'REMINDER_PREPARE_FAILED', pushOutcome: null, whatsappOutcome: null };
        await this.store.settle(c.id, s, now).catch(() => undefined);
        settled(s);
        return null;
      }
    });
    // `sending` just before the first vendor call: from here a crash leaves the row unretried (a vendor may have it).
    // A row a later tick claimed again meanwhile (this one was stale) is no longer ours and is not sent.
    const sending = await this.store.markSending(
      prepared.flatMap((r) => (r ? [{ id: r.id, kind: r.nudge.kind }] : [])),
      now,
    );
    const ready = prepared.filter((r): r is Ready => r !== null && sending.has(r.id));
    const pushed = await this.push(ready.filter((r) => r.nudge.push), now);
    const whatsapp = await mapLimit(ready, PARALLEL, (r) => this.whatsapp(r, now));
    // The provider holds an opt-out we never heard (21610): marked as her STOP, so tomorrow does not try again.
    await this.replies
      .optedOut(ready.flatMap((r, n) => (whatsapp[n] === 'WHATSAPP_OPTED_OUT' ? [r.sub.doctorId] : [])), now)
      .catch((e: unknown) => log.error('NUDGE_OPTED_OUT_FAILED', e instanceof Error ? e.message : String(e)));
    const outcomes = ready.map((r, n) => ({ r, s: settle(r.nudge.push ? (pushed.get(r.sub.doctorId) ?? 'PUSH_UNAVAILABLE') : null, whatsapp[n] ?? null) }));
    await mapLimit(outcomes, PARALLEL, async ({ r, s }) => {
      await this.store.settle(r.id, s, now);
      settled(s);
      log.info(s.code, 'daily nudge', { doctorId: r.sub.doctorId, kind: r.nudge.kind, line: r.template ?? 'fixed', push: s.pushOutcome, whatsapp: s.whatsappOutcome });
    });
  }

  private async push(items: readonly Ready[], now: Date): Promise<Map<string, DeliveryOutcome>> {
    if (!items.length) return new Map();
    try {
      // The message id rides along (`data.m`): a tap tells the server which message opened the app.
      return await this.delivery.push(items.map((r) => ({ doctorId: r.sub.doctorId, ...r.nudge.push!, url: '/today', ref: r.id })), now);
    } catch (e) {
      log.error('REMINDER_PUSH_FAILED', e instanceof Error ? e.message : String(e));
      return new Map(items.map((r) => [r.sub.doctorId, 'PUSH_UNAVAILABLE' as const]));
    }
  }

  private async whatsapp(r: Ready, now: Date): Promise<string | null> {
    // Only the daily reminder goes on WhatsApp, and only on a day with something to do.
    if (!r.nudge.whatsapp || !r.work) return null;
    if (!r.phone) return 'NO_PHONE';
    try {
      return await this.delivery.whatsapp({ doctorId: r.sub.doctorId, phone: r.phone, variables: whatsappVariables(r.name, r.work, `${this.webLink}?m=${r.id}`), ref: r.id }, now);
    } catch (e) {
      log.error('REMINDER_WHATSAPP_FAILED', e instanceof Error ? e.message : String(e));
      return 'WHATSAPP_UNAVAILABLE';
    }
  }
}
