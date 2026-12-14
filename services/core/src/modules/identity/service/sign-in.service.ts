import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { TERMS_VERSION, type AdMeasurementAtSignIn, type CodeChannel, type Me, type Session, type StartSignInResponse, type Terms } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { ipKey } from '../../../platform/ip-key';
import { log } from '../../../platform/log';
import { pgCode } from '../../../platform/pg-code';
import { atSignIn } from '../domain/ad-measurement';
import {
  afterWrongTry,
  CODE_LOG_PURGE_EVERY_MS,
  CODE_LOG_RETENTION_DAYS,
  CODE_WINDOW_SECONDS,
  checkRefusal,
  minutesText,
  REFRESH_TTL_SECONDS,
  RESEND_AFTER_SECONDS,
  REUSE_GRACE_SECONDS,
  SMS_AFTER_WHATSAPP_SECONDS,
  sendRefusal,
} from '../domain/policy';
import { ACCOUNTS, ReservationBusy, type Accounts, type DoctorRow } from '../repository/accounts';
import { noticeHash } from './ad-notices';
import { normalisePhone } from './phone';
import { SESSIONS, type RotateResult, type Sessions } from '../repository/sessions';
import { TokenService } from './tokens';
import { VERIFICATION, type StartOutcome, type VerificationPort } from './verification';

/** Postgres: a foreign key was violated (here: the doctor's row went while a session was being written). */
const FOREIGN_KEY = '23503';

/** The doctor as `/v1/me` starts from: the controller adds the role, the public name, an open deletion and the ad measurement view. */
export type MeBase = Omit<Me, 'role' | 'publicName' | 'deletion' | 'adMeasurement'> & { adAllowed: boolean };

/** Logs keep the country code and the last two digits only. */
export const maskPhone = (p: string): string => (p.length > 6 ? `${p.slice(0, 3)}****${p.slice(-2)}` : '***');

/** Spine step 2: sign up or sign in with a code on WhatsApp (SMS fallback), then keep the session fresh. */
@Injectable()
export class SignInService {
  private lastPurge = 0;
  constructor(
    @Inject(VERIFICATION) private readonly verification: VerificationPort,
    @Inject(ACCOUNTS) private readonly accounts: Accounts,
    @Inject(SESSIONS) private readonly sessions: Sessions,
    @Inject(TokenService) private readonly tokens: TokenService,
  ) {}

  async start(typed: string, wanted: CodeChannel | undefined, ip: string, now = new Date()): Promise<StartSignInResponse> {
    const phone = mobileOrRefuse(typed);
    const key = ipKey(ip);
    this.purgeNowAndThen(now);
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
    const r = await this.accounts.reserveSend(phone, key, channel, now, sendRefusal).catch(busy);
    if (!r.ok) throw new AppError('RATE_LIMITED', r.refusal);
    const outcome = await this.verification.start(phone, channel);
    if (!outcome.ok && outcome.reason !== 'unknown') await this.accounts.releaseSend(r.id);
    return outcome;
  }

  /** `ad`: the notice's switch as the code step sent it (ADR-0023); nothing from an older build. */
  async verify(typed: string, code: string, termsVersion: string, ip: string, now = new Date(), ad?: AdMeasurementAtSignIn): Promise<Session> {
    // Checked before the code, so an app with old terms does not spend one of the code's tries.
    if (termsVersion !== TERMS_VERSION) throw new AppError('TERMS_OUTDATED', 'The terms have changed. Read the new terms to continue.');
    const phone = mobileOrRefuse(typed);
    const windowStart = new Date(now.getTime() - CODE_WINDOW_SECONDS * 1000);
    // Counted (as wrong, until the vendor says otherwise) before the vendor is asked, so parallel guesses share one count.
    const r = await this.accounts.reserveCheck(phone, ipKey(ip), now, windowStart, (c) => checkRefusal(c, now)).catch(busy);
    // No code sent in the window: nothing to check. Refused without a row or a vendor call, so junk costs no tries.
    if (!r.ok && 'noCode' in r) throw new AppError('CODE_EXPIRED', 'That code has expired. Ask for a new one.');
    if (!r.ok) {
      log.warn('CODE_CHECK_LOCKED', `checks refused for ${maskPhone(phone)}`, { retryAfterSeconds: r.refusal.retryAfterSeconds });
      throw new AppError('RATE_LIMITED', r.refusal.message, undefined, { retryAfterSeconds: r.refusal.retryAfterSeconds });
    }
    const result = await this.verification.check(phone, code);
    if (result === 'unavailable') {
      await this.accounts.releaseCheck(r.id);
      throw new AppError('DEPENDENCY_UNAVAILABLE', 'We could not check the code just now. Try again.');
    }
    if (result === 'wrong') {
      const after = afterWrongTry(r.counts, now);
      const left = after.triesLeft === 0 ? `No tries left. Try again in ${minutesText(after.retryAfterSeconds!)}.` : `${after.triesLeft} ${after.triesLeft === 1 ? 'try' : 'tries'} left.`;
      throw new AppError('CODE_INVALID', `That code is not right. ${left}`, undefined, after);
    }
    // The vendor's verdict wins: a failure to record it must not refuse a doctor whose code was right (the vendor has
    // spent the code, so a retry could only fail). The row stays "wrong" (one wrong try counted); the failure is logged.
    await this.accounts.settleCheck(r.id, result).catch((e: unknown) => {
      log.error('CODE_CHECK_SETTLE_FAILED', e instanceof Error ? e.message : String(e), { outcome: result });
    });
    if (result === 'expired') throw new AppError('CODE_EXPIRED', 'That code has expired. Ask for a new one.');
    // Worked out before the account is read, so nothing about an account's own choice shows before the code is right.
    const choice = atSignIn(ad, termsVersion, noticeHash);
    if (choice.unknownNotice) log.warn('AD_NOTICE_UNKNOWN', `ad measurement: sign-in under notice ${choice.unknownNotice}, which this server does not hold`, { notice: choice.unknownNotice });
    const doctor = await this.accounts.signIn(phone, termsVersion, now, choice);
    log.info(doctor.isNew ? 'DOCTOR_SIGNED_UP' : 'DOCTOR_SIGNED_IN', `doctor ${doctor.id}`, { adMeasurement: doctor.adMeasurement });
    const refresh = this.newRefresh(now);
    await this.sessions.issue(doctor.id, randomUUID(), refresh.hash, refresh.expiresAt).catch((e: unknown) => {
      // The account's deletion ran between the two statements (R1-43): the doctor's row is gone. The code is spent, so
      // the doctor asks for a new one, and that sign-in starts a new account.
      if (pgCode(e) === FOREIGN_KEY) throw new AppError('CODE_EXPIRED', 'That code has expired. Ask for a new one.');
      throw e;
    });
    return this.session(doctor, doctor.isNew, refresh, now);
  }

  async refresh(refreshToken: string, now = new Date()): Promise<Session> {
    const successor = this.tokens.successorOf(refreshToken);
    const next = { ...successor, expiresAt: new Date(now.getTime() + REFRESH_TTL_SECONDS * 1000) };
    const r = await this.sessions.rotate(this.tokens.hashRefresh(refreshToken), next, now).catch((e: unknown): RotateResult => {
      // The account's deletion ran while this token was being spent: there is no doctor to issue the next one to.
      if (pgCode(e) === FOREIGN_KEY) return { kind: 'invalid' };
      throw e;
    });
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

  /** Ends the session this refresh token belongs to; its doctor, or null for a token this server never issued. */
  async signOut(refreshToken: string, now = new Date()): Promise<string | null> {
    return this.sessions.revokeFamilyOf(this.tokens.hashRefresh(refreshToken), now);
  }

  /**
   * Retention: code sends and checks older than 30 days are deleted, at most once an hour per process, on the start
   * path. No scheduler is needed, and a failure only logs: it never blocks a sign-in.
   */
  purgeNowAndThen(now: Date): void {
    if (now.getTime() - this.lastPurge < CODE_LOG_PURGE_EVERY_MS) return;
    this.lastPurge = now.getTime();
    void this.purgeCodeLog(now).catch((e: unknown) => log.warn('CODE_LOG_PURGE_FAILED', e instanceof Error ? e.message : String(e)));
  }

  async purgeCodeLog(now: Date): Promise<number> {
    const n = await this.accounts.purgeCodeLog(new Date(now.getTime() - CODE_LOG_RETENTION_DAYS * 24 * 60 * 60 * 1000));
    if (n) log.info('CODE_LOG_PURGED', `${n} code sends and checks older than ${CODE_LOG_RETENTION_DAYS} days deleted`);
    return n;
  }

  async me(doctorId: string): Promise<MeBase> {
    return this.toMe(await this.accounts.findById(doctorId));
  }

  /** What Rx calls the doctor (onboarding's first question; changeable later). */
  async rename(doctorId: string, displayName: string): Promise<MeBase> {
    return this.toMe(await this.accounts.setDisplayName(doctorId, displayName));
  }

  private toMe(d: DoctorRow | null): MeBase {
    if (!d) throw new AppError('UNAUTHENTICATED', 'This session has ended. Sign in again.');
    return { id: d.id, phone: d.phoneE164, displayName: d.displayName, credentials: d.credentials, termsVersion: d.termsVersion, adAllowed: d.adMeasurement };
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
      adMeasurement: { allowed: doctor.adMeasurement },
    };
  }
}

/** A reservation that waited past its lock timeout (a burst on this phone or network) is a rate limit, not a 500. */
function busy(e: unknown): never {
  if (!(e instanceof ReservationBusy)) throw e;
  log.warn('CODE_RESERVATION_BUSY', e.message);
  throw new AppError('RATE_LIMITED', 'Too many requests for this number at once. Try again in a moment.');
}

/** The phone as canonical E.164, or VALIDATION_FAILED for a number that cannot sign in (a landline, an invalid one). */
function mobileOrRefuse(typed: string): string {
  const phone = normalisePhone(typed);
  // Watched at launch: a refusal of a real mobile would mean the numbering metadata is behind (keep libphonenumber-js current).
  if (!phone) log.warn('PHONE_REFUSED', `not a mobile number: ${maskPhone(typed)}`);
  if (!phone) throw new AppError('VALIDATION_FAILED', 'That is not a mobile number. Check it and try again.');
  return phone;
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
