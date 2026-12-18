import { Inject, Injectable } from '@nestjs/common';
import type { AdminDoctor } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { firstNameOf, publicNameOf } from '../domain/public-name';
import { ACCOUNTS, type Accounts, type DoctorRow } from '../repository/accounts';
import { ERASURES, type Erasures } from '../repository/erasures';
import { typedPhoneToE164 } from './phone';

/**
 * Who a doctor is in public. Other contexts ask here (never identity's tables): content names a note's reviewer from
 * it. Credentials are set by an admin only, so a doctor cannot give themselves a degree on a trust line.
 */
@Injectable()
export class DirectoryService {
  constructor(
    @Inject(ACCOUNTS) private readonly accounts: Accounts,
    @Inject(ERASURES) private readonly erasures: Erasures,
  ) {}

  /**
   * True while a doctor with this id has an account; false for an id that never was one, and once the account is
   * deleted. Billing asks before it opens a plan or an order, so money is never taken for an account that is gone.
   */
  async exists(doctorId: string): Promise<boolean> {
    return (await this.accounts.findById(doctorId)) !== null;
  }

  /**
   * True while the doctor has asked to delete their account and it is not finished (`account-deletion.service.ts`).
   * Billing sells nothing to such an account.
   */
  async closing(doctorId: string): Promise<boolean> {
    return (await this.erasures.openAmong([doctorId])).has(doctorId);
  }

  /** Which of these doctors have asked to delete their account. Engagement sends them no reminder meanwhile. */
  closingAmong(doctorIds: readonly string[]): Promise<Set<string>> {
    return this.erasures.openAmong(doctorIds);
  }

  /** The doctor's public name ("A. Rao, MD"); null when there is no such doctor or they have no display name yet. */
  async publicName(doctorId: string): Promise<string | null> {
    const d = await this.accounts.findById(doctorId);
    return d ? publicNameOf(d.displayName, d.credentials) : null;
  }

  /**
   * How Rx addresses and reaches a doctor (engagement's reminder, R1-13): their phone and the first word of their
   * display name after any title they typed ("Dr Asha Rao" → "Asha"; null before they gave one, or a title alone).
   * Null when there is no such doctor.
   */
  async contactOf(doctorId: string): Promise<{ phone: string; firstName: string | null } | null> {
    const d = await this.accounts.findById(doctorId);
    if (!d) return null;
    return { phone: d.phoneE164, firstName: firstNameOf(d.displayName) };
  }

  /** The account behind an E.164 number (a WhatsApp reply's sender, R1-212); null when none has it. Never creates one. */
  async idByPhone(phoneE164: string): Promise<string | null> {
    return (await this.accounts.findByPhone(phoneE164))?.id ?? null;
  }

  /**
   * Admin: the account behind a number as an admin typed it (billing's plan grants, R1-185). Not a mobile number:
   * VALIDATION_FAILED; no account has it: NOT_FOUND. Never creates an account. Gives the last four digits only.
   */
  async findByTypedPhone(typed: string): Promise<{ doctorId: string; displayName: string | null; phoneLast4: string }> {
    const phone = typedPhoneToE164(typed);
    if (!phone) throw new AppError('VALIDATION_FAILED', 'That is not a mobile number.');
    const d = await this.accounts.findByPhone(phone);
    if (!d) throw new AppError('NOT_FOUND', 'No SkillRx account has this number.');
    return { doctorId: d.id, displayName: d.displayName, phoneLast4: phone.slice(-4) };
  }

  /** Admin: a doctor's name and credentials. No such doctor: NOT_FOUND. */
  async adminView(doctorId: string): Promise<AdminDoctor> {
    const d = await this.accounts.findById(doctorId);
    if (!d) throw new AppError('NOT_FOUND', 'No such doctor.');
    return toAdminDoctor(d);
  }

  /** Admin: sets or clears a doctor's credentials. No such doctor: NOT_FOUND. */
  async setCredentials(doctorId: string, credentials: string | null, adminId: string): Promise<AdminDoctor> {
    const d = await this.accounts.setCredentials(doctorId, credentials);
    if (!d) throw new AppError('NOT_FOUND', 'No such doctor.');
    log.info('IDENTITY_CREDENTIALS_SET', 'an admin set a doctor\'s credentials', { doctorId, adminId, cleared: credentials === null });
    return toAdminDoctor(d);
  }
}

const toAdminDoctor = (d: DoctorRow): AdminDoctor => ({
  id: d.id,
  displayName: d.displayName,
  credentials: d.credentials,
  publicName: publicNameOf(d.displayName, d.credentials),
});
