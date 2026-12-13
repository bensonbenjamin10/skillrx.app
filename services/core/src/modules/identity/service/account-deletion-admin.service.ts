import { Inject, Injectable } from '@nestjs/common';
import { indianMobileToE164, type AdminDeletionPreview, type AdminErasure, type AdminErasures } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';
import { SECOND_PASS_AFTER_MS } from '../domain/erasure';
import { ACCOUNTS, type Accounts } from '../repository/accounts';
import { ERASURES, type Erasure, type Erasures } from '../repository/erasures';
import { AccountDeletionService } from './account-deletion.service';
import { normalisePhone } from './phone';
import { RolesService } from './roles.service';

/** How far back the list shows deletions that are done. */
const FINISHED_FOR_MS = 30 * 86_400_000;
const MAX_LISTED = 200;
/** A second pass this long after its time is one that keeps failing. */
const OVERDUE_AFTER_MS = SECOND_PASS_AFTER_MS + 10 * 60_000;

/**
 * What an admin sees and starts of account deletions (R1-43 part 3; the connector's tools). The ask and Keep
 * themselves are `AccountDeletionService`'s, with the admin named: one set of rules for both doors.
 */
@Injectable()
export class AccountDeletionAdminService {
  constructor(
    @Inject(ERASURES) private readonly erasures: Erasures,
    @Inject(ACCOUNTS) private readonly accounts: Accounts,
    @Inject(RolesService) private readonly roles: RolesService,
    @Inject(AccountDeletionService) private readonly deletion: AccountDeletionService,
    @Inject(ENV) private readonly env: Pick<Env, 'ACCOUNT_DELETION_WINDOW_DAYS'>,
  ) {}

  /** The account behind a number as an admin typed it, and what the delete screen would tell that doctor. */
  async preview(typed: string, now = new Date()): Promise<AdminDeletionPreview> {
    const t = typed.trim();
    const phone = normalisePhone(t.startsWith('+') ? t.replace(/[\s\-().]/g, '') : (indianMobileToE164(t) ?? ''));
    if (!phone) throw new AppError('VALIDATION_FAILED', 'That is not a mobile number.');
    const doctor = await this.accounts.findByPhone(phone);
    if (!doctor) throw new AppError('NOT_FOUND', 'No SkillRx account has this number.');
    return { doctorId: doctor.id, displayName: doctor.displayName, phoneLast4: phone.slice(-4), deletion: await this.deletion.read(doctor.id, now) };
  }

  async list(now = new Date()): Promise<AdminErasures> {
    const rows = await this.erasures.list(new Date(now.getTime() - FINISHED_FOR_MS), MAX_LISTED);
    return { windowDays: this.env.ACCOUNT_DELETION_WINDOW_DAYS, erasures: await Promise.all(rows.map((e) => this.view(e, now))) };
  }

  private async view(e: Erasure, now: Date): Promise<AdminErasure> {
    const doctor = e.state === 'pending' ? await this.accounts.findById(e.doctorId) : null;
    const held = e.state === 'pending' && e.eraseAfter <= now && !!doctor && this.roles.roleOfPhone(doctor.phoneE164) === 'admin';
    const overdue = e.state === 'erasing' && !!e.erasingSince && now.getTime() - e.erasingSince.getTime() > OVERDUE_AFTER_MS;
    return {
      doctorId: e.doctorId,
      doctor: doctor && { displayName: doctor.displayName, phoneLast4: doctor.phoneE164.slice(-4) },
      requestedAt: e.requestedAt.toISOString(),
      requestedBy: e.requestedBy,
      dueOn: e.dueOn,
      state: held ? 'held' : overdue ? 'overdue' : e.state,
      finishedAt: e.finishedAt?.toISOString() ?? null,
    };
  }
}
