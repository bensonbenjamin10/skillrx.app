import { createHmac } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { ASK_DEMO, type AskDemoBody, AskDemoResponse, indiaToday } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';
import { ipKey } from '../../../platform/ip-key';
import { log } from '../../../platform/log';
import { GroundedAskService } from '../../ai';
import { type Grounding, GroundingReadService } from '../../content';
import { RateWindow } from '../domain/rate-window';
import { askPassages } from '../domain/rx-ask';
import { DEMO_BURST_PER_MINUTE, DEMO_IN_FLIGHT, DEMO_MAX_OUTPUT_TOKENS, DEMO_NOTE_HOLD_MS, DEMO_PER_ADDRESS, demoReply, nearlyFull, secondsToNextIndiaDay } from '../domain/rx-demo';
import { RX_DEMO, type RxDemo } from '../repository/rx-demo';

/**
 * The keys the counts are kept under: keyed hashes, and the key is the day's own (derived from the server's secret,
 * the label and the day), so one day's rows cannot be linked to the next and nothing stored is a visitor id or an
 * address.
 */
export function demoKeys(secret: string, day: string, visitor: string, ip: string): { visitor: string; address: string } {
  const ofDay = createHmac('sha256', secret).update(`ask-demo|${day}`).digest();
  const keyed = (kind: string, value: string) => createHmac('sha256', ofDay).update(`${kind}|${value}`).digest('hex');
  return { visitor: keyed('visitor', visitor), address: keyed('address', ipKey(ip)) };
}

const busy = () => new AppError('DEPENDENCY_UNAVAILABLE', 'Rx is busy. Try again in a moment.');

/**
 * The website's Ask Rx demo (ADR-0021; docs/domains/learning.md, "The website's demo"). A visitor with no account
 * types a question about one line of one note (`ASK_DEMO`); Rx answers it from that note alone, with one model call.
 * The day's total is the cost ceiling and counts calls made; a visitor and an address have a share of it. Nothing a
 * visitor types is kept or logged. The site's key is checked by the route's guard before any of this runs.
 */
@Injectable()
export class AskDemoService {
  private readonly burst = new RateWindow(DEMO_BURST_PER_MINUTE, 60_000);
  private inFlight = 0;
  private held: { until: number; read: Grounding | null } | null = null;

  constructor(
    @Inject(RX_DEMO) private readonly counts: RxDemo,
    @Inject(GroundingReadService) private readonly grounding: GroundingReadService,
    @Inject(GroundedAskService) private readonly rx: GroundedAskService,
    @Inject(ENV) private readonly env: Pick<Env, 'JWT_SECRET' | 'ASK_DEMO_PER_DAY'>,
  ) {}

  async ask(body: AskDemoBody, now = new Date()): Promise<AskDemoResponse> {
    const day = indiaToday(now);
    const limit = (cap: 'visitor' | 'shared', left: number, message: string) => new AppError('DEMO_LIMIT', message, undefined, { cap, left, retryAfterSeconds: secondsToNextIndiaDay(now) });
    // No address, no call: without it one visitor could take the whole day by clearing a cookie.
    if (!body.ip) throw limit('shared', 0, 'Rx cannot take a question from here right now.');
    const keys = demoKeys(this.env.JWT_SECRET, day, body.visitor, body.ip);
    if (!this.burst.take(keys.address, now.getTime())) throw new AppError('RATE_LIMITED', 'That is a lot of questions in a minute. Wait a moment and ask again.', undefined, { retryAfterSeconds: 60 });
    // Read before anything is counted: while the note is not there to answer from, nobody is charged.
    const read = await this.note(now).catch((e: unknown) => {
      log.error('ASK_DEMO_NOTE', "the demo's note could not be read", { error: e instanceof Error ? e.name : 'unknown' });
      return null;
    });
    if (!read) throw busy();
    if (this.inFlight >= DEMO_IN_FLIGHT) throw busy();
    this.inFlight += 1;
    try {
      const perDay = this.env.ASK_DEMO_PER_DAY;
      const taken = await this.counts.take(day, keys, { visitor: ASK_DEMO.perVisitor, address: DEMO_PER_ADDRESS, all: perDay });
      const left = Math.max(0, ASK_DEMO.perVisitor - taken.visitor);
      if (!taken.ok) {
        if (taken.cap === 'visitor') throw limit('visitor', 0, `That's your ${ASK_DEMO.perVisitor} questions for today. Rx answers more tomorrow.`);
        throw limit('shared', left, 'Rx has answered all it can here today. More tomorrow.');
      }
      if (taken.all === perDay) log.warn('ASK_DEMO_LIMIT', "the demo's day is used up: the site shows its stored example until the India day turns", { used: taken.all, perDay });
      else if (taken.all === nearlyFull(perDay)) log.warn('ASK_DEMO_LIMIT', "the demo's day is four fifths used", { used: taken.all, perDay });
      const started = performance.now();
      // The call is paid for from here on, whatever comes back: only the visitor's own count is given back.
      const result = await this.rx.ask(body.question, [], askPassages(read.passages), read.selectedLine, { purpose: 'ask.demo', maxOutputTokens: DEMO_MAX_OUTPUT_TOKENS }).catch(() => ({ kind: 'failed' as const, code: 'INTERNAL' as const }));
      // What goes out is made and checked here, so a reply that cannot be sent is a failure like any other.
      const out = result.kind === 'failed' ? null : AskDemoResponse.safeParse({ ...this.shape(result, read), left });
      const latencyMs = Math.round(performance.now() - started);
      if (!out?.success) {
        await this.counts.giveBack(day, keys.visitor).catch(() => undefined);
        log.warn('ASK_DEMO_FAILED', 'the demo could not answer', { code: result.kind === 'failed' ? result.code : 'REPLY_UNSENDABLE', latencyMs });
        throw busy();
      }
      log.info('ASK_DEMO_ANSWERED', 'the demo answered a visitor', { state: out.data.state, latencyMs, used: taken.all, perDay });
      return out.data;
    } finally {
      this.inFlight -= 1;
    }
  }

  /**
   * Deletes the counts of days gone by (the scheduler's tick). Yesterday's rows count nothing today (the keys are
   * the day's own), so a day's rows go at the first tick after its midnight: within a day or so of being made, well
   * inside the 2 days the privacy policy gives.
   */
  async purge(now = new Date()): Promise<number> {
    const gone = await this.counts.purge(indiaToday(now));
    if (gone) log.info('ASK_DEMO_PURGED', "old counts of the website's demo were deleted", { rows: gone });
    return gone;
  }

  private shape(kept: Parameters<typeof demoReply>[0], read: Grounding): ReturnType<typeof demoReply> | null {
    try {
      return demoReply(kept, read.passages, read.place);
    } catch {
      return null;
    }
  }

  /**
   * The demo's note, as Rx reads it: held for a minute per process, so a flood never becomes a flood of reads. Null
   * (held too) while the note is not live, or its selected line no longer reads as the site shows it: the site then
   * shows its stored example, and the log says so. A read that fails is not held.
   */
  private async note(now: Date): Promise<Grounding | null> {
    if (this.held && now.getTime() < this.held.until && now.getTime() >= this.held.until - DEMO_NOTE_HOLD_MS) return this.held.read;
    const at = { topic: ASK_DEMO.topic, block: ASK_DEMO.block, part: null, cell: null, range: [ASK_DEMO.range[0], ASK_DEMO.range[1]] as [number, number] };
    let read = await this.grounding.open(ASK_DEMO.segment, at);
    if (!read) log.error('ASK_DEMO_NOTE', "the demo's note is not live, or has no such line", { topic: ASK_DEMO.topic });
    else if (read.selectedLine !== ASK_DEMO.selected) {
      log.error('ASK_DEMO_NOTE', "the demo's line no longer reads as the website shows it: update ASK_DEMO and the site's copy together", { topic: ASK_DEMO.topic, version: read.topic?.version });
      read = null;
    }
    this.held = { until: now.getTime() + DEMO_NOTE_HOLD_MS, read };
    return read;
  }
}
