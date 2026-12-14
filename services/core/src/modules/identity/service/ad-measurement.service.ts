import { Inject, Injectable } from '@nestjs/common';
import type { AdMeasurement, SetAdMeasurementBody } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { FIRST_NOTE, type FirstNote } from '../../../platform/first-note';
import { log } from '../../../platform/log';
import { fromMe } from '../domain/ad-measurement';
import { ACCOUNTS, type Accounts } from '../repository/accounts';
import { AccountDeletionService } from './account-deletion.service';
import { noticeHash } from './ad-notices';

/**
 * Ad measurement as the Me tab reads and sets it (ADR-0023). The value lives on the doctor's row; every change adds a
 * row to the history, which is the proof of what she agreed to. Nothing here sends anything to Meta or Google.
 */
@Injectable()
export class AdMeasurementService {
  constructor(
    @Inject(ACCOUNTS) private readonly accounts: Accounts,
    @Inject(FIRST_NOTE) private readonly notes: FirstNote,
    @Inject(AccountDeletionService) private readonly deletion: AccountDeletionService,
  ) {}

  /** The choice as Me shows it. `firstNoteDone` picks the screen's lede: the server says which, the app never works it out. */
  async view(doctorId: string, allowed: boolean): Promise<AdMeasurement> {
    return { allowed, firstNoteDone: await this.notes.firstNoteDone(doctorId) };
  }

  /** Me's switch: the value itself. The same value twice changes nothing and is not an error. */
  async set(doctorId: string, body: SetAdMeasurementBody): Promise<AdMeasurement> {
    const change = fromMe(body, noticeHash);
    if (!change) {
      log.warn('AD_NOTICE_UNKNOWN', `ad measurement: "on" from Me under notice ${body.notice}, which this server does not hold`, { notice: body.notice });
      throw new AppError('VALIDATION_FAILED', `notice: unknown notice version "${body.notice}"`, [{ path: 'notice', message: 'not a notice this server holds' }]);
    }
    const set = await this.accounts.setAdMeasurement(doctorId, change);
    // A token that outlived its account: deleted, or simply not a session. Never an old value.
    if (!set) throw await this.deletion.goneOrEnded(doctorId);
    if (change.noticeHash === null) log.warn('AD_NOTICE_UNKNOWN', `ad measurement: turned off from Me under notice ${body.notice}, which this server does not hold`, { notice: body.notice });
    // Logged only for a real change (one line per history row): the same value again says nothing.
    if (set.changed) log.info('AD_MEASUREMENT_SET', `doctor ${doctorId} ad measurement ${set.doctor.adMeasurement ? 'on' : 'off'}`, { source: 'me' });
    return this.view(doctorId, set.doctor.adMeasurement);
  }
}
