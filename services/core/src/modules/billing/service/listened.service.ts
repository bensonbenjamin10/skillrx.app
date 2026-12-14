import { Inject, Injectable } from '@nestjs/common';
import type { ListenedBody, ListenedResponse, ListenSpanOutcome } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { READING_PLACES, type ReadingPlaces } from '../../../platform/reading';
import { AnswerKeyService } from '../../content';
import { DoctorZoneService, TasterService } from '../../path';
import { dayContaining } from '../domain/day';
import { onServerClock } from '../domain/listened';
import { stopIndex } from '../domain/meter';
import type { PreparedSpan } from '../domain/model';
import { ENTITLEMENTS, type Entitlements } from '../repository/entitlements';
import { METER_STORE, type MeterStore } from '../repository/meter';
import { BILLING_CONFIG, type BillingConfig } from './config';
import { MeterService } from './meter.service';

type Note = { blockIds: string[]; furthest: number } | null;

/**
 * Listening done offline from a downloaded note, counted when the device is back (R1-25 P4; server plan §4, v2 M3).
 * The device enforced the last allowance it knew; here the server counts what it can verify and caps it. Each span is
 * put on the server's clock, charged once (its id) to the reading day that holds its start, never for time that has
 * not passed or that another span covers, and never past the day's allowance. "Taster or plan" is judged at the span's
 * start, so a plan bought later refunds nothing. A span that uses up today records the stop in its topic, at the
 * block (capped by reach; the listen rule extends it when read for listening); a past day gets only the allowance cap.
 */
@Injectable()
export class ListenedService {
  constructor(
    @Inject(METER_STORE) private readonly store: MeterStore,
    @Inject(ENTITLEMENTS) private readonly entitlements: Entitlements,
    @Inject(BILLING_CONFIG) private readonly config: BillingConfig,
    @Inject(TasterService) private readonly taster: TasterService,
    @Inject(DoctorZoneService) private readonly zones: DoctorZoneService,
    @Inject(AnswerKeyService) private readonly keys: AnswerKeyService,
    @Inject(READING_PLACES) private readonly places: ReadingPlaces,
    @Inject(MeterService) private readonly meter: MeterService,
  ) {}

  async listened(doctorId: string, body: ListenedBody, now = new Date()): Promise<ListenedResponse> {
    const sentAt = new Date(body.sentAt);
    const out = new Map<string, ListenSpanOutcome>();
    const notes = new Map<string, Promise<Note>>();
    const prepared: PreparedSpan[] = [];
    for (const span of body.spans) {
      const set = (o: Omit<ListenSpanOutcome, 'spanId'>) => out.set(span.spanId, { spanId: span.spanId, ...o });
      const clock = onServerClock(new Date(span.startedAt), span.seconds, sentAt, now);
      if ('drop' in clock) {
        set({ outcome: 'dropped', countedSeconds: 0, reason: clock.drop });
        continue;
      }
      if (this.taster.isTaster(span.topicSlug) || (await this.entitlements.openAt(doctorId, clock.start))) {
        set({ outcome: 'exempt', countedSeconds: 0, reason: null });
        continue;
      }
      if (!notes.has(span.topicSlug)) notes.set(span.topicSlug, this.note(doctorId, span.topicSlug));
      const note = await notes.get(span.topicSlug)!;
      if (!note) {
        set({ outcome: 'dropped', countedSeconds: 0, reason: 'not_live' });
        continue;
      }
      // A block a later version dropped stops at the place reached, never further. The stop kept is the block rule's
      // (review L1): a listener's section rule is applied when the stop is read for listening, so reading never inherits it.
      const i = note.blockIds.indexOf(span.blockId);
      const stop = stopIndex(i >= 0 ? i : note.furthest, note.furthest);
      prepared.push({ id: span.spanId, topicSlug: span.topicSlug, blockId: span.blockId, start: clock.start, seconds: clock.seconds, stopAt: { blockId: note.blockIds[stop]!, blockIndex: stop } });
    }

    if (prepared.length) {
      const zone = await this.zones.zoneOf(doctorId);
      const m = this.config.meter;
      const outcome = await this.store.listened(
        doctorId,
        prepared,
        (t, prev, next) => {
          const window = dayContaining(t, zone, m.dayStartsAtHour, prev, next);
          return window ? { window, freeSeconds: m.freeMinutesPerDay * 60 } : null;
        },
        now,
      );
      if (outcome.kind === 'foreign') {
        log.warn('METER_SPAN_ID_REUSED', 'a listening span id came back from another doctor');
        throw new AppError('CONFLICT', 'That span id was already used.');
      }
      for (const r of outcome.results) out.set(r.spanId, r);
      if (outcome.crossedToday) log.info('METER_LIMIT_REACHED', 'offline listening used up the day; the doctor finishes at the stop');
    }

    const results = body.spans.map((s) => out.get(s.spanId)!);
    const over = results.filter((r) => r.reason === 'over_allowance' || r.reason === 'overlap');
    if (over.length) log.info('METER_OFFLINE_OVER', 'offline listening counted only in part', { spans: over.length, reasons: [...new Set(over.map((r) => r.reason))] });
    const dropped = results.filter((r) => r.outcome === 'dropped');
    if (dropped.length) log.info('METER_OFFLINE_SPAN_DROPPED', 'offline listening spans not counted', { spans: dropped.length, reasons: [...new Set(dropped.map((r) => r.reason))] });
    return { spans: results, meter: await this.meter.meter(doctorId, now) };
  }

  /** The live note's blocks and the furthest block reached (-1 for none); null when not live. */
  private async note(doctorId: string, slug: string): Promise<Note> {
    const key = await this.keys.liveKey(slug);
    if (!key) return null;
    const furthest = await this.places.furthestBlockId(doctorId, slug, key.blockIds);
    return { blockIds: key.blockIds, furthest: furthest ? key.blockIds.indexOf(furthest) : -1 };
  }
}
