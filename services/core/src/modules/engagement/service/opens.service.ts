import { Inject, Injectable } from '@nestjs/common';
import { log } from '../../../platform/log';
import { MESSAGE_LOG, type MessageLog } from '../repository/message-log';
import { NUDGE_SETTINGS, type NudgeSettingsStore } from '../repository/nudge-settings';

/**
 * The app was opened (R1-211): the moment ends the doctor's "away" days, and a nudge's id marks that message opened.
 * An id that is not hers or was not sent changes nothing, and the answer is the same either way.
 */
@Injectable()
export class OpensService {
  constructor(
    @Inject(NUDGE_SETTINGS) private readonly settings: NudgeSettingsStore,
    @Inject(MESSAGE_LOG) private readonly messages: MessageLog,
  ) {}

  async opened(doctorId: string, message: string | undefined, now = new Date()): Promise<void> {
    await this.settings.recordOpen(doctorId, now);
    if (message && (await this.messages.opened(message, doctorId, now))) log.info('NUDGE_OPENED', 'a nudge was opened', { doctorId, message });
  }
}
