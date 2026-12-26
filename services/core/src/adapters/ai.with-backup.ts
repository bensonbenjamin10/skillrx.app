import type { AiFailureCode, AiPort, AiReply, AiRequest, EmbedReply, EmbedRequest } from '../modules/ai';
import { log } from '../platform/log';

/** What a second vendor can mend. A reply withheld for safety stays withheld. */
const MENDABLE: ReadonlySet<AiFailureCode> = new Set(['AI_NOT_CONFIGURED', 'AI_TIMEOUT', 'AI_UNAVAILABLE', 'AI_RATE_LIMITED', 'AI_BAD_OUTPUT', 'AI_REJECTED']);
/** The backup's own trouble says nothing of the document: the first model's answer stands. */
const ABSENT: ReadonlySet<AiFailureCode> = new Set(['AI_NOT_CONFIGURED', 'AI_UNAVAILABLE', 'AI_RATE_LIMITED', 'AI_REJECTED']);
/** A call's time where it sets none (port.ts). */
const DEFAULT_MS = 25_000;
/** Less than this and the backup could not answer: it is not asked, and not paid for. */
const LEAST_MS = 2_000;

/**
 * Two vendors as one (ADR-0049): `first` is always asked first, `backup` only when `first` gives no reply to use. A daily
 * update's calls give the backup the call's whole time again, since nobody waits for them. Anywhere else a doctor may be
 * waiting at a screen, so the backup has only what is left of the call's time.
 */
export class AiWithBackup implements AiPort {
  constructor(
    private readonly first: AiPort | null,
    private readonly backup: AiPort,
  ) {}

  async generate(req: AiRequest): Promise<AiReply> {
    const started = performance.now();
    const reply: AiReply = this.first ? await this.first.generate(req) : { ok: false, code: 'AI_NOT_CONFIGURED' };
    if (reply.ok || !MENDABLE.has(reply.code)) return reply;
    let again = req;
    if (!req.purpose.startsWith('updates.')) {
      const left = Math.floor((req.timeoutMs ?? DEFAULT_MS) - (performance.now() - started));
      if (left < LEAST_MS) return reply;
      again = { ...req, timeoutMs: left };
    }
    log.warn('AI_BACKUP_ASKED', 'no reply to use from the first model; the backup is asked', { purpose: req.purpose, code: reply.code });
    const second = await this.backup.generate(again);
    return !second.ok && ABSENT.has(second.code) ? reply : second;
  }

  /** The search index holds one vendor's vectors, and another's cannot be compared with them. */
  embed(req: EmbedRequest): Promise<EmbedReply> {
    return this.first ? this.first.embed(req) : Promise.resolve({ ok: false, code: 'AI_NOT_CONFIGURED' });
  }
}
