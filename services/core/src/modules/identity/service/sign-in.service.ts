import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { TERMS_VERSION, type CodeChannel, type Me, type Session, type StartSignInResponse, type Terms } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import {
  ipKey,
  REFRESH_TTL_SECONDS,
  RESEND_AFTER_SECONDS,
  REUSE_GRACE_SECONDS,
  SMS_AFTER_WHATSAPP_SECONDS,
  sendRefusal,
} from '../domain/policy';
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

  async start(phone: string, wanted: CodeChannel | undefined, ip: string, now = new Date()): Promise<StartSignInResponse> {
    const key = ipKey(ip);
    // WhatsApp says "sent" even to a number with no WhatsApp. With no channel asked for, a resend soon after an
    // unused WhatsApp code goes by SMS. An explicit choice is always honoured.
    let channel: CodeChannel = wanted ?? 'whatsapp';
    if (!wanted) {
      const since = new Date(now.getTime() - SMS_AFTER_WHATSAPP_SECONDS * 1000);
      if ((await this.accounts.lastUnusedChannel(phone, since)) === 'whatsapp') channel = 'sms';
    }
    let outcome = await this.send(phone, key, channel, now);
    if (!outcome.ok && outcome.reason === 'channel_unavailable' && channel === 'whatsapp') {
      log.warn('CODE_WHATSAPP_FALLBACK', `WhatsApp is not available for ${maskPhone(phone)}; sending by SMS`);
      channel = 'sms';
      outcome = await this.send(phone, key, channel, now);
    }
    if (!outcome.ok) throw startError(outcome);
    log.info('CODE_SENT', `code sent to ${maskPhone(phone)}`, { channel });
    return { channel, resendAfterSeconds: RESEND_AFTER_SECONDS, alternatives: channel === 'whatsapp' ? ['sms'] : [] };
  }

  /** Reserves the send under the limits, then calls the vendor; a send that certainly failed is un-counted. */
  private async send(phone: string, key: string, channel: CodeChannel, now: Date): Promise<StartOutcome> {
    const r = await this.accounts.reserveSend(phone, key, channel, now, sendRefusal);
    if (!r.ok) throw new AppError('RATE_LIMITED', r.refusal);
    const outcome = await this.verification.start(phone, channel);
    if (!outcome.ok && outcome.reason !== 'unknown') await this.accounts.releaseSend(r.id);
    return outcome;
  }

  async verify(phone: string, code: string, termsVersion: string, now = new Date()): Promise<Session> {
    // Checked before the code, so an app with old terms does not spend one of the code's tries.
    if (termsVersion !== TERMS_VERSION) throw new AppError('TERMS_OUTDATED', 'The terms have changed. Read the new terms to continue.');
    const result = await this.verification.check(phone, code);
    if (result === 'wrong') throw new AppError('CODE_INVALID', 'That code is not right. Check the message and try again.');
    if (result === 'expired') throw new AppError('CODE_EXPIRED', 'That code has expired. Ask for a new one.');
    if (result === 'unavailable') throw new AppError('DEPENDENCY_UNAVAILABLE', 'We could not check the code just now. Try again.');
    const doctor = await this.accounts.signIn(phone, termsVersion, now);
    log.info(doctor.isNew ? 'DOCTOR_SIGNED_UP' : 'DOCTOR_SIGNED_IN', `doctor ${doctor.id}`);
    const refresh = this.newRefresh(now);
    await this.sessions.issue(doctor.id, randomUUID(), refresh.hash, refresh.expiresAt);
    return this.session(doctor, doctor.isNew, refresh, now);
  }

  async refresh(refreshToken: string, now = new Date()): Promise<Session> {
    const successor = this.tokens.successorOf(refreshToken);
    const next = { ...successor, expiresAt: new Date(now.getTime() + REFRESH_TTL_SECONDS * 1000) };
    const r = await this.sessions.rotate(this.tokens.hashRefresh(refreshToken), next, now);
    if (r.kind === 'reused') {
      if (now.getTime() - r.rotatedAt.getTime() < REUSE_GRACE_SECONDS * 1000) {
        // A lost response retried, or the app racing itself: answer with the same successor while it is unspent.
        const live = await this.sessions.liveSuccessor(successor.hash, now);
        const doctor = live && (await this.accounts.findById(live.doctorId));
        if (live && doctor) return this.session(doctor, false, { token: successor.token, expiresAt: live.expiresAt }, now);
        throw new AppError('CONFLICT', 'This token was just refreshed. Retry with the newest one.');
      }
      await this.sessions.revokeFamily(r.familyId, now);
      log.warn('REFRESH_REUSED', 'a spent refresh token was used again; its family is revoked', { familyId: r.familyId });
      throw new AppError('UNAUTHENTICATED', 'This session has ended. Sign in again.');
    }
    if (r.kind === 'invalid') throw new AppError('UNAUTHENTICATED', 'This session has ended. Sign in again.');
    const doctor = await this.accounts.findById(r.doctorId);
    if (!doctor) throw new AppError('UNAUTHENTICATED', 'This session has ended. Sign in again.');
    return this.session(doctor, false, next, now);
  }

  async signOut(refreshToken: string, now = new Date()): Promise<void> {
    await this.sessions.revokeFamilyOf(this.tokens.hashRefresh(refreshToken), now);
  }

  async me(doctorId: string): Promise<Omit<Me, 'role' | 'publicName'>> {
    return this.toMe(await this.accounts.findById(doctorId));
  }

  /** What Rx calls the doctor (onboarding's first question; changeable later). */
  async rename(doctorId: string, displayName: string): Promise<Omit<Me, 'role' | 'publicName'>> {
    return this.toMe(await this.accounts.setDisplayName(doctorId, displayName));
  }

  private toMe(d: DoctorRow | null): Omit<Me, 'role' | 'publicName'> {
    if (!d) throw new AppError('UNAUTHENTICATED', 'This session has ended. Sign in again.');
    return { id: d.id, phone: d.phoneE164, displayName: d.displayName, credentials: d.credentials, termsVersion: d.termsVersion };
  }

  terms(): Terms {
    return { version: TERMS_VERSION, url: `https://skillrx.app/terms/${TERMS_VERSION}` };
  }

  private newRefresh(now: Date): { token: string; hash: string; expiresAt: Date } {
    return { ...this.tokens.newRefresh(), expiresAt: new Date(now.getTime() + REFRESH_TTL_SECONDS * 1000) };
  }

  private session(doctor: DoctorRow, isNew: boolean, refresh: { token: string; expiresAt: Date }, now: Date): Session {
    const access = this.tokens.signAccess(doctor.id, now);
    return {
      accessToken: access.token,
      accessExpiresAt: access.expiresAt.toISOString(),
      refreshToken: refresh.token,
      refreshExpiresAt: refresh.expiresAt.toISOString(),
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
    case 'unknown':
      return new AppError('CODE_DELAYED', 'Sending is slow right now. If a code arrives, use it; otherwise ask for a new one.');
    default:
      return new AppError('DEPENDENCY_UNAVAILABLE', 'We could not send a code just now. Try again.');
  }
}
