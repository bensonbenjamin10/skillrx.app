import { Inject, Injectable } from '@nestjs/common';
import { SAVED_LABELS_MAX, type ChangeLabelBody, type NewLabelBody, type SavedLabelResponse, type SavedRemovedResponse } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { RateWindow } from '../domain/rate-window';
import { savedLabelView } from '../domain/saved';
import { SAVED, type Saved } from '../repository/saved';

/** How many label changes one doctor may send in a minute (renaming sends one as the doctor types; a guard, not a product limit). */
export const LABEL_WRITES_PER_MINUTE = 120;

const tooMany = () => new AppError('LABEL_LIMIT', `You can keep ${SAVED_LABELS_MAX} labels. Delete one to make another.`);
const gone = () => new AppError('NOT_FOUND', 'That label is no longer there.');

/**
 * A doctor's own labels for what they save (R1-22; board SavedLabelsPhone): at most four in use, a name and one of
 * four colours each. Deleting one leaves what was in it saved, and can be undone until another label is deleted.
 */
@Injectable()
export class SavedLabelsService {
  private readonly writes = new RateWindow(LABEL_WRITES_PER_MINUTE, 60_000);

  constructor(@Inject(SAVED) private readonly saved: Saved) {}

  async create(doctorId: string, body: NewLabelBody, now = new Date()): Promise<SavedLabelResponse> {
    this.guard(doctorId, now);
    const done = await this.saved.newLabel({ id: body.id, doctorId, name: body.name, colour: body.colour }, SAVED_LABELS_MAX, now);
    if (done.kind === 'conflict') throw new AppError('CONFLICT', 'That label cannot be made again.');
    if (done.kind === 'limit') throw tooMany();
    return { label: savedLabelView(done.label) };
  }

  async change(doctorId: string, id: string, body: ChangeLabelBody, now = new Date()): Promise<SavedLabelResponse> {
    this.guard(doctorId, now);
    const label = await this.saved.changeLabel(id, doctorId, body);
    if (!label) throw gone();
    return { label: savedLabelView(label) };
  }

  /** Also answers `removed` when the label was not there: deleting twice is not an error. */
  async remove(doctorId: string, id: string, now = new Date()): Promise<SavedRemovedResponse> {
    this.guard(doctorId, now);
    await this.saved.deleteLabel(id, doctorId, now);
    return { removed: true };
  }

  async restore(doctorId: string, id: string, now = new Date()): Promise<SavedLabelResponse> {
    this.guard(doctorId, now);
    const done = await this.saved.restoreLabel(id, doctorId, SAVED_LABELS_MAX);
    if (done.kind === 'absent') throw gone();
    if (done.kind === 'limit') throw tooMany();
    return { label: savedLabelView(done.label) };
  }

  private guard(doctorId: string, now: Date): void {
    if (this.writes.take(doctorId, now.getTime())) return;
    log.warn('SAVED_RATE_LIMITED', 'too many label changes in a minute');
    throw new AppError('RATE_LIMITED', 'That is a lot of changes in a minute. Wait a moment and try again.');
  }
}
