import { Inject, Injectable } from '@nestjs/common';
import { SAVED_ITEMS_MAX, SAVED_LABELS_MAX, type ChangeItemBody, type SavedItem, type SavedItemResponse, type SavedListResponse, type SavedRemovedResponse, type SaveItemBody } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { SavedReadService } from '../../content';
import { RateWindow } from '../domain/rate-window';
import { anchorKey, savedItemView, savedLabelView, standings } from '../domain/saved';
import { ATTEMPTS, type Attempts } from '../repository/attempts';
import { SAVED, type Saved, type StoredItem, type StoredLabel } from '../repository/saved';

/** How many saves, changes and removals one doctor may send in a minute (a guard against a runaway app, not a product limit). */
export const SAVED_WRITES_PER_MINUTE = 60;

const atLimit = () => new AppError('SAVED_LIMIT', `You have ${SAVED_ITEMS_MAX} saved. Remove one to save another.`);
const badLabel = () => new AppError('VALIDATION_FAILED', 'That label is not one of yours.', [{ path: 'labelId', message: 'not a label of yours in use' }]);

/**
 * Saved (R1-22; boards SavedLibrary*, SavedSavePhone, SavedStates). A doctor saves a section of a note or a question,
 * with one of their labels and a line of their own, and finds it in Library › Saved. Where a save lands and whether
 * the live note still has it come from content's SavedReadService (titles and stems only: nothing here is reading, so
 * the meter is never asked). A question's standing is the doctor's latest counted answer to it.
 */
@Injectable()
export class SavedService {
  private readonly writes = new RateWindow(SAVED_WRITES_PER_MINUTE, 60_000);

  constructor(
    @Inject(SAVED) private readonly saved: Saved,
    @Inject(SavedReadService) private readonly notes: SavedReadService,
    @Inject(ATTEMPTS) private readonly attempts: Attempts,
  ) {}

  /** Everything saved in notes that are live now, newest first, with the labels in use. Items of a note that is not live are kept and left out. */
  async list(doctorId: string): Promise<SavedListResponse> {
    const [rows, labels] = await Promise.all([this.saved.items(doctorId), this.saved.labels(doctorId)]);
    const items = await this.views(doctorId, rows, labels, 'live');
    return { items, labels: labels.map(savedLabelView), hidden: rows.length - items.length, limits: { labels: SAVED_LABELS_MAX, items: SAVED_ITEMS_MAX } };
  }

  async save(doctorId: string, id: string, body: SaveItemBody, now = new Date()): Promise<SavedItemResponse> {
    this.guard(doctorId, now);
    const at = await this.notes.anchorFor(body.topic, body.kind === 'section' ? { block: body.block! } : { questionId: body.questionId! });
    if (at.kind === 'none') throw new AppError('NOT_FOUND', 'This topic is not available.');
    if (at.kind === 'absent') {
      if (body.kind === 'question') throw new AppError('NOT_FOUND', 'This question is no longer in the note.');
      throw new AppError('VALIDATION_FAILED', 'That block is not in this note.', [{ path: 'block', message: 'not a block of the live version' }]);
    }
    const { anchorId, title, topicTitle, version } = at.anchor;
    const item = { id, doctorId, kind: body.kind, topicSlug: body.topic, anchorId, fromBlock: body.kind === 'section' ? body.block! : null, topicTitle, title, line: body.line, labelId: body.labelId, topicVersion: version };
    const done = await this.withRoom(doctorId, (max) => this.saved.save(item, max, now));
    switch (done.kind) {
      case 'conflict':
        throw new AppError('CONFLICT', 'That save belongs to something else.');
      case 'label':
        throw badLabel();
      case 'limit':
        throw atLimit();
      case 'saved':
        return { item: await this.view(doctorId, done.item) };
    }
  }

  async change(doctorId: string, id: string, body: ChangeItemBody, now = new Date()): Promise<SavedItemResponse> {
    this.guard(doctorId, now);
    const done = await this.saved.change(id, doctorId, body, now);
    if (done.kind === 'absent') throw new AppError('NOT_FOUND', 'That is no longer saved.');
    if (done.kind === 'label') throw badLabel();
    return { item: await this.view(doctorId, done.item) };
  }

  /** Can be undone ({@link restore}) until the doctor removes another item or saves this section or question again. */
  async remove(doctorId: string, id: string, now = new Date()): Promise<SavedRemovedResponse> {
    this.guard(doctorId, now);
    await this.saved.remove(id, doctorId, now);
    return { removed: true };
  }

  /**
   * Undo of a remove (board SavedMoreStatesRemove: "Removed from Saved." with Undo). The item is back as it was, with
   * its line, label and first-saved time, and in its old place in the list. The note is not asked: an item the note
   * no longer has comes back too, as `changed`.
   */
  async restore(doctorId: string, id: string, now = new Date()): Promise<SavedItemResponse> {
    this.guard(doctorId, now);
    const done = await this.withRoom(doctorId, (max) => this.saved.restore(id, doctorId, max));
    if (done.kind === 'absent') throw new AppError('NOT_FOUND', 'That can no longer be brought back.');
    if (done.kind === 'limit') throw atLimit();
    return { item: await this.view(doctorId, done.item) };
  }

  /** The limit is on what the doctor can see and remove: items of notes that are not live just now make no one wait. */
  private async withRoom<T extends { kind: string }>(doctorId: string, write: (max: number) => Promise<T>): Promise<T> {
    const done = await write(SAVED_ITEMS_MAX);
    if (done.kind !== 'limit') return done;
    const hidden = await this.hidden(doctorId);
    return hidden > 0 ? write(SAVED_ITEMS_MAX + hidden) : done;
  }

  private guard(doctorId: string, now: Date): void {
    if (this.writes.take(doctorId, now.getTime())) return;
    log.warn('SAVED_RATE_LIMITED', 'too many saved changes in a minute');
    throw new AppError('RATE_LIMITED', 'That is a lot of changes in a minute. Wait a moment and try again.');
  }

  /** How many of the doctor's items are in notes that are not live (the opening of a live note is always there). */
  private async hidden(doctorId: string): Promise<number> {
    const rows = await this.saved.items(doctorId);
    const live = new Set((await this.notes.savedFacts([...new Set(rows.map((r) => r.topicSlug))].map((slug) => ({ slug, kind: 'section' as const, anchorId: '' })))).map((f) => f.slug));
    return rows.filter((r) => !live.has(r.topicSlug)).length;
  }

  /** One item after a write. Unlike the list it is always answered: for a note that is not live, with its saved words. */
  private async view(doctorId: string, row: StoredItem): Promise<SavedItem> {
    return (await this.views(doctorId, [row], await this.saved.labels(doctorId), 'all'))[0]!;
  }

  private async views(doctorId: string, rows: readonly StoredItem[], labels: readonly StoredLabel[], show: 'live' | 'all'): Promise<SavedItem[]> {
    if (!rows.length) return [];
    const questionTopics = [...new Set(rows.filter((r) => r.kind === 'question').map((r) => r.topicSlug))];
    const [facts, answers] = await Promise.all([
      this.notes.savedFacts(rows.map((r) => ({ slug: r.topicSlug, kind: r.kind, anchorId: r.anchorId }))),
      this.attempts.countedIn(doctorId, questionTopics),
    ]);
    const now = new Map(facts.map((f) => [anchorKey({ topicSlug: f.slug, kind: f.kind, anchorId: f.anchorId }), f]));
    const inUse = new Set(labels.map((l) => l.id));
    const standing = standings(answers);
    return rows.filter((r) => show === 'all' || now.has(anchorKey(r))).map((r) => savedItemView(r, now.get(anchorKey(r)), inUse, standing));
  }
}
