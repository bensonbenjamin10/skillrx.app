import type { AiFailureCode, AiPort, AiReply, AiRequest, EmbedReply, EmbedRequest } from '../modules/ai';
import { log } from '../platform/log';

/** What a second vendor can mend. A reply withheld for safety stays withheld. */
const MENDABLE: ReadonlySet<AiFailureCode> = new Set(['AI_NOT_CONFIGURED', 'AI_TIMEOUT', 'AI_UNAVAILABLE', 'AI_RATE_LIMITED', 'AI_BAD_OUTPUT', 'AI_REJECTED']);

/** The backup's own trouble says nothing of the document: the first model's answer stands. */
const ABSENT: ReadonlySet<AiFailureCode> = new Set(['AI_NOT_CONFIGURED', 'AI_UNAVAILABLE', 'AI_RATE_LIMITED', 'AI_REJECTED']);

/**
 * Two vendors as one (ADR-0049): `first` is always asked first; `backup` only when `first` gives no reply to use, with the
 * call's time again, since nobody waits at a screen for these. Only the daily updates' own calls have the backup: they
 * hold published papers and the reviewing doctors' words on them. A learner's questions stay with `first`, the one vendor our privacy page says receives them.
 */
export class AiWithBackup implements AiPort {
  constructor(
    private readonly first: AiPort | null,
    private readonly backup: AiPort,
  ) {}

  async generate(req: AiRequest): Promise<AiReply> {
    const reply: AiReply = this.first ? await this.first.generate(req) : { ok: false, code: 'AI_NOT_CONFIGURED' };
    if (reply.ok || !MENDABLE.has(reply.code) || !req.purpose.startsWith('updates.')) return reply;
    log.warn('AI_BACKUP_ASKED', 'no reply to use from the first model; the backup is asked', { purpose: req.purpose, code: reply.code });
    const second = await this.backup.generate(req);
    return !second.ok && ABSENT.has(second.code) ? reply : second;
  }

  /** The search index holds one vendor's vectors, and another's cannot be compared with them. */
  embed(req: EmbedRequest): Promise<EmbedReply> {
    return this.first ? this.first.embed(req) : Promise.resolve({ ok: false, code: 'AI_NOT_CONFIGURED' });
  }
}
