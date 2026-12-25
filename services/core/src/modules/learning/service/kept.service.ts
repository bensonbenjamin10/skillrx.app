import { Inject, Injectable } from '@nestjs/common';
import type { KeptResponse } from '@skillrx/contracts';
import { AnswerKeyService, SavedReadService } from '../../content';
import { keptIn, wrongIn } from '../domain/kept';
import { ATTEMPTS, type Attempts } from '../repository/attempts';
import { KEPT, type Kept } from '../repository/kept';
import { SavedService } from './saved.service';

/**
 * What a doctor has kept (ADR-0042): the counts on their page and the notes behind them. Read only, and a fixed number
 * of queries however many notes they have read. Titles and answers come from content's services, live notes only.
 */
@Injectable()
export class KeptService {
  constructor(
    @Inject(KEPT) private readonly kept: Kept,
    @Inject(ATTEMPTS) private readonly attempts: Attempts,
    @Inject(SavedService) private readonly saved: SavedService,
    @Inject(AnswerKeyService) private readonly keys: AnswerKeyService,
    @Inject(SavedReadService) private readonly notes: SavedReadService,
  ) {}

  async summary(doctorId: string): Promise<KeptResponse> {
    const [saved, marks, checks] = await Promise.all([this.saved.list(doctorId), this.kept.marksByNote(doctorId), this.attempts.countedChecks(doctorId)]);
    const missed = [...new Set(checks.filter((c) => !c.correct).map((c) => c.topicSlug))];
    const slugs = [...new Set([...marks.map((m) => m.topicSlug), ...missed])];
    const [answers, facts, titled] = await Promise.all([
      this.attempts.countedIn(doctorId, missed),
      missed.length ? this.keys.noteFacts(missed.map((slug) => ({ slug, blockId: null }))) : [],
      // Every live note has its opening, so asking for it is asking for the note's title.
      slugs.length ? this.notes.savedFacts(slugs.map((slug) => ({ slug, kind: 'section' as const, anchorId: '' }))) : [],
    ]);
    const titles = new Map(titled.map((t) => [t.slug, t.topicTitle]));
    return { saved: saved.items.length, marks: keptIn(marks, titles), wrong: keptIn(wrongIn(answers, facts), titles) };
  }
}
