import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { AccountDeletion, DeletionRequest, RequestDeletionResponse } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { ACCOUNT_PLAN, type AccountPlans } from '../../../platform/account-plan';
import { DOCTOR_ERASERS, PHONE_ERASERS, type DoctorEraser, type PhoneEraser } from '../../../platform/erasure';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { pgCode } from '../../../platform/pg-code';
import { runWithTrace } from '../../../platform/trace';
import { DOCTOR_ZONES, type DoctorZones } from '../../../platform/zones';
import { daysLeft, dueOf, SECOND_PASS_AFTER_MS } from '../domain/erasure';
import { ACCOUNTS, type Accounts } from '../repository/accounts';
import { ERASURES, type Erasure, type Erasures } from '../repository/erasures';
import { RolesService } from './roles.service';

/** Accounts begun, and second passes run, in one tick. Deletions are rare; the rest wait a minute. */
const MAX_PER_TICK = 50;
/** Requests looked at in one tick, counting those held or failed. */
const MAX_TRIED_PER_TICK = 500;
/** A request held because the account is an admin's is logged this often, not every minute. */
const HELD_LOG_EVERY_MS = 60 * 60_000;
const GONE = 'This account has been deleted.';
const ENDED = 'This session has ended. Sign in again.';

/** What one tick did, for the log and the tests. `locked`: another process held the tick. */
export interface DeletionTick {
  locked: boolean;
  begun: number;
  held: number;
  finished: number;
  failed: number;
}

/**
 * Delete my account (R1-43, ADR-0019; `docs/domains/identity.md`, "Account deletion"). The doctor asks; every device
 * is signed out; until the date they can sign in and keep the account; on the date the tick deletes it: identity's
 * own rows first (the number is free at once), then every context's rows through `DOCTOR_ERASERS`, and once more
 * after the last access token has run out.
 */
@Injectable()
export class AccountDeletionService {
  private readonly windowDays: number;
  private readonly heldLogged = new Map<string, number>();

  constructor(
    @Inject(ERASURES) private readonly erasures: Erasures,
    @Inject(ACCOUNTS) private readonly accounts: Accounts,
    @Inject(RolesService) private readonly roles: RolesService,
    @Inject(DOCTOR_ZONES) private readonly zones: DoctorZones,
    @Inject(ACCOUNT_PLAN) private readonly plans: AccountPlans,
    @Inject(DOCTOR_ERASERS) private readonly erasers: readonly DoctorEraser[],
    @Inject(PHONE_ERASERS) private readonly phoneErasers: readonly PhoneEraser[],
    @Inject(ENV) env: Pick<Env, 'ACCOUNT_DELETION_WINDOW_DAYS'>,
  ) {
    this.windowDays = env.ACCOUNT_DELETION_WINDOW_DAYS;
  }

  /** The delete screen's one read. */
  async read(doctorId: string, now = new Date()): Promise<AccountDeletion> {
    const doctor = await this.accounts.findById(doctorId);
    if (!doctor) throw await this.goneOrEnded(doctorId);
    const [zone, standing, plan] = await Promise.all([this.zones.zoneOf(doctorId), this.erasures.find(doctorId), this.plans.planOf(doctorId, now)]);
    return {
      windowDays: this.windowDays,
      wouldBeDueOn: dueOf(now, zone, this.windowDays).dueOn,
      request: standing ? toRequest(standing, now, zone) : null,
      plan: plan && { ...plan, paidUntil: plan.paidUntil.toISOString() },
      duties: this.roles.roleOfPhone(doctor.phoneE164) === 'admin',
    };
  }

  /** The open request for `/v1/me`, or null. */
  async openRequest(doctorId: string, now = new Date()): Promise<DeletionRequest | null> {
    const standing = await this.erasures.find(doctorId);
    return standing ? toRequest(standing, now, await this.zones.zoneOf(doctorId)) : null;
  }

  /**
   * The ask. A request that already stands is answered as it is, whoever asks and with whatever id: each tap of
   * "Delete my account" after a Keep is a new request with a new date, and a retry of a lost answer gets the first.
   * `by`: an admin makes the ask for a doctor who asked the team (the connector's tool); the same rules, recorded as
   * the admin's.
   */
  async ask(doctorId: string, requestId: string, now = new Date(), by: { adminId: string } | null = null): Promise<RequestDeletionResponse> {
    const none = () => (by ? new AppError('NOT_FOUND', 'No such doctor.') : new AppError('UNAUTHENTICATED', ENDED));
    const standing = await this.erasures.find(doctorId);
    if (standing) return answer(standing);
    const doctor = await this.accounts.findById(doctorId);
    if (!doctor) throw none();
    if (this.roles.roleOfPhone(doctor.phoneE164) === 'admin')
      throw new AppError('ACCOUNT_HAS_DUTIES', 'An admin account cannot be deleted here. Ask the SkillRx team to remove its admin role first.');
    const due = dueOf(now, await this.zones.zoneOf(doctorId), this.windowDays);
    const made = await this.erasures.request({ doctorId, requestId, requestedAt: now, ...due, requestedBy: by ? 'admin' : 'doctor', adminId: by?.adminId ?? null });
    if (!made) throw none();
    if (made.created)
      log.info('ACCOUNT_DELETION_REQUESTED', by ? 'an admin asked to delete a doctor\'s account; every session is ended' : 'a doctor asked to delete their account; every session is ended', {
        doctorId,
        dueOn: made.erasure.dueOn,
        windowDays: this.windowDays,
        ...(by ? { adminId: by.adminId } : {}),
      });
    // With no window the deletion starts in this call. If it fails here, the tick carries it out within a minute.
    if (made.created && this.windowDays === 0)
      await this.begin(made.erasure, now).catch((e: unknown) => log.error('ERASURE_BEGIN_FAILED', 'the deletion could not start with the request; the tick will', { doctorId, pg: pgCode(e) }));
    return answer(made.erasure);
  }

  /**
   * Keep my account. Also fine when there was no request. Once the deletion has started there is nothing to keep.
   * `by`: an admin withdraws a request an admin made; the doctor's own request is refused (CONFLICT).
   */
  async keep(doctorId: string, by: { adminId: string } | null = null): Promise<{ kept: true }> {
    // An admin withdraws only what an admin asked for: a request the doctor made in the app is their own consent, and
    // an admin undoing it would leave them with an account they believe is going (PR 74 review, M1).
    const kept = await this.erasures.keep(doctorId, by ? 'admin' : undefined);
    if (kept === 'theirs') throw new AppError('CONFLICT', 'The doctor asked for this in the app. Only they can keep the account: they sign in and tap “Keep my account”.');
    if (kept === 'gone') throw new AppError('ACCOUNT_DELETED', GONE);
    if (kept === 'none' && !(await this.accounts.findById(doctorId))) throw by ? new AppError('NOT_FOUND', 'No such doctor.') : new AppError('UNAUTHENTICATED', ENDED);
    if (kept === 'kept') log.info('ACCOUNT_DELETION_KEPT', by ? 'an admin withdrew the request to delete a doctor\'s account' : 'a doctor kept their account; the request is withdrawn', { doctorId, ...(by ? { adminId: by.adminId } : {}) });
    return { kept: true };
  }

  /**
   * One tick at `now`, under the tick's lock and its own trace id: begins every request whose time has come, then
   * runs the second pass of those begun at least 20 minutes ago.
   */
  tick(now = new Date()): Promise<DeletionTick> {
    return runWithTrace(`erasures-${randomUUID()}`, async () => {
      const report: DeletionTick = { locked: false, begun: 0, held: 0, finished: 0, failed: 0 };
      const ran = await this.erasures.withTickLock(async () => {
        // `now` moves on with the tick, so "20 minutes after it began" is counted from when each one really began.
        const started = Date.now();
        const at = () => new Date(now.getTime() + Date.now() - started);
        // A request that stays where it is (held for an admin, or failed) is stepped over, so it never takes the
        // place of one that can start: the list is read again without those already tried.
        const tried: string[] = [];
        while (report.begun < MAX_PER_TICK && tried.length < MAX_TRIED_PER_TICK) {
          const due = await this.erasures.due(now, MAX_PER_TICK - report.begun, tried);
          if (!due.length) break;
          for (const e of due) {
            tried.push(e.doctorId);
            const did = await this.begin(e, at()).catch((err: unknown) => {
              log.error('ERASURE_BEGIN_FAILED', 'a deletion could not start; the next tick tries again', { doctorId: e.doctorId, pg: pgCode(err) });
              return 'failed' as const;
            });
            if (did !== 'not_due') report[did] += 1;
          }
        }
        for (const e of await this.erasures.awaitingSecondPass(new Date(now.getTime() - SECOND_PASS_AFTER_MS), MAX_PER_TICK)) {
          const pass = await this.pass(e.doctorId);
          if (pass.rows) log.warn('ERASURE_LATE_WRITES', 'rows were written for an account after it was deleted; the second pass removed them', { doctorId: e.doctorId, rows: pass.rows });
          if (!pass.clean) {
            report.failed += 1;
            continue;
          }
          await this.erasures.finish(e.doctorId, at());
          report.finished += 1;
          log.info('ACCOUNT_ERASED', 'an account and its data are deleted', { doctorId: e.doctorId });
        }
      });
      if (!ran) report.locked = true;
      return report;
    });
  }

  /** Starts one erasure (the doctor's row, their sign-in logs) and runs the first pass of the contexts. */
  private async begin(e: Erasure, now: Date): Promise<'begun' | 'held' | 'not_due'> {
    // Read before the row goes: afterwards nobody can say whose plan it was.
    const plan = await this.plans.planOf(e.doctorId, now).catch(() => null);
    // The number, too, is known only while the row stands: what is kept under it goes first (the website's waitlist,
    // ADR-0022). A failure throws, so the row stays and the next tick tries both again.
    if (e.eraseAfter <= now) await this.forgetPhone(e.doctorId);
    const did = await this.erasures.begin(e.doctorId, now, (phone) => this.roles.roleOfPhone(phone) === 'admin');
    if (did === 'held') {
      if (now.getTime() - (this.heldLogged.get(e.doctorId) ?? 0) >= HELD_LOG_EVERY_MS) {
        this.heldLogged.set(e.doctorId, now.getTime());
        log.warn('ERASURE_HELD_FOR_DUTIES', 'an account due for deletion holds the admin role; it stays until the role is removed', { doctorId: e.doctorId, dueOn: e.dueOn });
      }
      return did;
    }
    if (did !== 'begun') return did;
    this.heldLogged.delete(e.doctorId);
    log.info('ACCOUNT_ERASURE_BEGUN', "a doctor's account is deleted; their number is free", { doctorId: e.doctorId, dueOn: e.dueOn });
    if (plan)
      log.warn('ERASED_WITH_PLAN', 'an account was deleted with a plan still running', { doctorId: e.doctorId, source: plan.source, store: plan.store, willRenew: plan.willRenew, paidUntil: plan.paidUntil.toISOString() });
    await this.pass(e.doctorId);
    return did;
  }

  /** Every phone eraser, for the doctor's number while it is still known. Safe to repeat. */
  private async forgetPhone(doctorId: string): Promise<void> {
    if (!this.phoneErasers.length) return;
    const doctor = await this.accounts.findById(doctorId);
    // An admin's account is held, not deleted (ERASURE_HELD_FOR_DUTIES): what it keeps by number stays with it.
    if (!doctor || this.roles.roleOfPhone(doctor.phoneE164) === 'admin') return;
    for (const eraser of this.phoneErasers) {
      const rows = await eraser.forgetPhone(doctor.phoneE164).catch((err: unknown) => {
        log.error('ERASURE_PHONE_FAILED', "a context could not forget the doctor's number; the deletion waits for the next tick", { doctorId, context: eraser.context, pg: pgCode(err) });
        throw err;
      });
      if (rows) log.info('ERASURE_PHONE_FORGOTTEN', "a deleted doctor's number was taken off a list", { doctorId, context: eraser.context, rows });
    }
  }

  /** Every context's eraser, each in its own transaction. One that fails is logged and the rest go on. */
  private async pass(doctorId: string): Promise<{ clean: boolean; rows: number }> {
    let clean = true;
    let rows = 0;
    for (const eraser of this.erasers) {
      try {
        rows += await eraser.erase(doctorId);
      } catch (err) {
        clean = false;
        log.error('ERASURE_PASS_FAILED', 'a context could not erase its rows; the next tick tries again', { doctorId, context: eraser.context, pg: pgCode(err) });
      }
    }
    return { clean, rows };
  }

  /** For a token whose doctor is gone: deleted (there is a request on record), or simply not a session. */
  async goneOrEnded(doctorId: string): Promise<AppError> {
    return (await this.erasures.find(doctorId)) ? new AppError('ACCOUNT_DELETED', GONE) : new AppError('UNAUTHENTICATED', ENDED);
  }
}

const answer = (e: Erasure): RequestDeletionResponse => ({ requestedAt: e.requestedAt.toISOString(), dueOn: e.dueOn });
const toRequest = (e: Erasure, now: Date, zone: string): DeletionRequest => ({ ...answer(e), daysLeft: daysLeft(e.dueOn, now, zone) });
