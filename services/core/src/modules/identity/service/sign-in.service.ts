import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { CodeChannel, Me, Session, StartSignInResponse } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { REFRESH_TTL_SECONDS, RESEND_AFTER_SECONDS, REUSE_GRACE_SECONDS, sendRefusal } from '../domain/policy';
import { ACCOUNTS, type Accounts, type DoctorRow } from '../repository/accounts';
import { SESSIONS, type Sessions } from '../repository/sessions';
import { TokenService } from './tokens';
import { VERIFICATION, type StartOutcome, type VerificationPort } from './verification';

/** Logs keep the country code and the last two digits only. */
export const maskPhone = (p: string): string => (p.length > 6 ? `${p.slice(0, 3)}****${p.slice(-2)}` : '***');

/** Spine step 2: sign up or sign in with a code on WhatsApp (SMS fallback), then keep the session fresh. */
@Injectable()
export class SignInService {
  constructor(
    @Inject(VERIFICATION) private readonly verification: VerificationPort,
    @Inject(ACCOUNTS) private readonly accounts: Accounts,
    @Inject(SESSIONS) private readonly sessions: Sessions,
    @Inject(TokenService) private readonly tokens: TokenService,
  ) {}

  async start(phone: string, wanted: CodeChannel, ip: string, now = new Date()): Promise<StartSignInResponse> {
    const refusal = sendRefusal(await this.accounts.countSends(phone, ip, now));
    if (refusal) throw new AppError('RATE_LIMITED', refusal);

    let channel = wanted;
    let outcome = await this.verification.start(phone, channel);
    if (!outcome.ok && outcome.reason === 'channel_unavailable' && channel === 'whatsapp') {
      log.warn('CODE_WHATSAPP_FALLBACK', `WhatsApp could not reach ${maskPhone(phone)}; sending by SMS`);
      channel = 'sms';
      outcome = await this.verification.start(phone, channel);
    }
    if (!outcome.ok) throw startError(outcome);
    await this.accounts.recordSend(phone, ip, channel, now);
    log.info('CODE_SENT', `code sent to ${maskPhone(phone)}`, { channel });
    return { channel, resendAfterSeconds: RESEND_AFTER_SECONDS };
  }

  async verify(phone: string, code: string, termsVersion: string, now = new Date()): Promise<Session> {
    const result = await this.verification.check(phone, code);
    if (result === 'wrong') throw new AppError('CODE_INVALID', 'That code is not right. Check the message and try again.');
    if (result === 'expired') throw new AppError('CODE_EXPIRED', 'That code has expired. Ask for a new one.');
    if (result === 'unavailable') throw new AppError('DEPENDENCY_UNAVAILABLE', 'We could not check the code just now. Try again.');
    const doctor = await this.accounts.signIn(phone, termsVersion, now);
    log.info(doctor.isNew ? 'DOCTOR_SIGNED_UP' : 'DOCTOR_SIGNED_IN', `doctor ${doctor.id}`);
    return this.issue(doctor, doctor.isNew, randomUUID(), now);
  }

  async refresh(refreshToken: string, now = new Date()): Promise<Session> {
    const spent = await this.sessions.spend(this.tokens.hashRefresh(refreshToken), now);
    if (spent.kind === 'reused') {
      const raced = now.getTime() - spent.rotatedAt.getTime() < REUSE_GRACE_SECONDS * 1000;
      if (!raced) {
        await this.sessions.revokeFamily(spent.familyId, now);
        log.warn('REFRESH_REUSED', 'a spent refresh token was used again; its family is revoked', { familyId: spent.familyId });
      }
      throw new AppError('UNAUTHENTICATED', 'This session has ended. Sign in again.');
    }
    if (spent.kind === 'invalid') throw new AppError('UNAUTHENTICATED', 'This session has ended. Sign in again.');
    const doctor = await this.accounts.findById(spent.doctorId);
    if (!doctor) throw new AppError('UNAUTHENTICATED', 'This session has ended. Sign in again.');
    return this.issue(doctor, false, spent.familyId, now);
  }

  async signOut(refreshToken: string, now = new Date()): Promise<void> {
    await this.sessions.revokeFamilyOf(this.tokens.hashRefresh(refreshToken), now);
  }

  async me(doctorId: string): Promise<Me> {
    const d = await this.accounts.findById(doctorId);
    if (!d) throw new AppError('UNAUTHENTICATED', 'This session has ended. Sign in again.');
    return { id: d.id, phone: d.phoneE164, displayName: d.displayName, termsVersion: d.termsVersion };
  }

  private async issue(doctor: DoctorRow, isNew: boolean, familyId: string, now: Date): Promise<Session> {
    const access = this.tokens.signAccess(doctor.id, now);
    const refresh = this.tokens.newRefresh();
    const refreshExpiresAt = new Date(now.getTime() + REFRESH_TTL_SECONDS * 1000);
    await this.sessions.issue(doctor.id, familyId, refresh.hash, refreshExpiresAt);
    return {
      accessToken: access.token,
      accessExpiresAt: access.expiresAt.toISOString(),
      refreshToken: refresh.token,
      refreshExpiresAt: refreshExpiresAt.toISOString(),
      doctor: { id: doctor.id, displayName: doctor.displayName, isNew },
    };
  }
}

function startError(o: Exclude<StartOutcome, { ok: true }>): AppError {
  switch (o.reason) {
    case 'invalid_phone':
      return new AppError('VALIDATION_FAILED', 'That number cannot receive codes. Check it and try again.');
    case 'rate_limited':
      return new AppError('RATE_LIMITED', 'Too many codes for this number. Try again in 10 minutes.');
    case 'channel_unavailable':
      return new AppError('DEPENDENCY_UNAVAILABLE', 'We could not send a code to this number. Try again later.');
    default:
      return new AppError('DEPENDENCY_UNAVAILABLE', 'We could not send a code just now. Try again.');
  }
}
