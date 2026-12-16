import { Inject, Injectable } from '@nestjs/common';
import { GRANT_MAX_DAYS, type AdminGrantBody, type AdminGrantPreview, type AdminGrantResult } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { currentTraceId } from '../../../platform/trace';
import { DirectoryService } from '../../identity';
import { addPeriod } from '../domain/subscription';
import { PLAN_GRANTS, type PlanGrants } from '../repository/grants';
import { CheckoutService } from './checkout.service';
import { BILLING_CONFIG, type BillingConfig } from './config';

const DAY_MS = 86_400_000;
export const GRANTS_ENABLED = Symbol('GRANTS_ENABLED');

/**
 * An admin gives a plan to an account, or ends the grants it holds (R1-185; the connector's `grant_plan` and
 * `revoke_grant`). A grant is an entitlement with source 'grant': the meter, access and "Your plan" read it as they read
 * a paid plan, and a later purchase queues after it as after any plan. Grants are off where GRANTS_ENABLED is false
 * (production by default); ending one always works, so a grant is never stuck. Logs name the doctor by id and the
 * number by its last four digits only.
 */
@Injectable()
export class AdminGrantsService {
  constructor(
    @Inject(PLAN_GRANTS) private readonly grants: PlanGrants,
    @Inject(BILLING_CONFIG) private readonly config: BillingConfig,
    @Inject(CheckoutService) private readonly checkout: Pick<CheckoutService, 'entitlement'>,
    @Inject(DirectoryService) private readonly directory: Pick<DirectoryService, 'findByTypedPhone' | 'exists' | 'closing' | 'contactOf'>,
    @Inject(GRANTS_ENABLED) private readonly enabled: boolean,
  ) {}

  /** The account behind the number, what it has now and what could be granted. Writes nothing. */
  async preview(typed: string, now = new Date()): Promise<AdminGrantPreview> {
    const who = await this.directory.findByTypedPhone(typed);
    const [state, open, closing] = await Promise.all([this.checkout.entitlement(who.doctorId, now), this.grants.open(who.doctorId, now), this.directory.closing(who.doctorId)]);
    return {
      ...who,
      grantsEnabled: this.enabled,
      closing,
      plans: this.config.plans.map((p) => ({ id: p.id, name: p.name, period: p.period, defaultEndsAt: addPeriod(now, p.period).toISOString() })),
      entitlement: state.entitlement,
      yourPlan: state.yourPlan,
      grants: open.map((g) => ({ id: g.id, plan: g.plan, planName: this.nameOf(g.plan), periodStart: g.periodStart.toISOString(), periodEnd: g.periodEnd.toISOString() })),
    };
  }

  async grant(adminId: string, doctorId: string, body: AdminGrantBody, now = new Date()): Promise<AdminGrantResult> {
    if (!this.enabled) {
      log.warn('BILLING_GRANT_REFUSED', 'a plan grant was refused: grants are off on this server', { doctorId, adminId });
      throw new AppError('GRANTS_OFF', 'Plan grants are switched off on this server.');
    }
    const plan = this.config.plans.find((p) => p.id === body.plan);
    if (!plan) throw new AppError('NOT_FOUND', 'No such plan.');
    const end = new Date(body.endsAt);
    if (end <= now) throw new AppError('VALIDATION_FAILED', 'The grant must end in the future.', [{ path: 'endsAt', message: 'in the past' }]);
    if (end.getTime() - now.getTime() > GRANT_MAX_DAYS * DAY_MS)
      throw new AppError('VALIDATION_FAILED', `A grant runs for ${GRANT_MAX_DAYS} days at most.`, [{ path: 'endsAt', message: 'too far ahead' }]);
    if (!(await this.directory.exists(doctorId))) throw new AppError('NOT_FOUND', 'No such doctor.');
    if (await this.directory.closing(doctorId)) throw new AppError('ACCOUNT_CLOSING', 'This account is set to be deleted. Nothing is granted to it.');
    const outcome = await this.grants.grant({ grantId: body.grantId, doctorId, plan: plan.id, end, now, by: { adminId, reason: body.reason, traceId: currentTraceId() } });
    if (outcome === 'conflict') {
      log.warn('BILLING_GRANT_ID_REUSED', 'a plan grant reused the id of another grant; nothing was granted', { doctorId, adminId });
      throw new AppError('CONFLICT', 'This grantId was already used for another account or plan. Nothing was granted.', [{ path: 'grantId', message: 'already used' }]);
    }
    if (outcome === 'granted') log.info('BILLING_GRANT_CREATED', 'an admin granted a plan', { doctorId, adminId, plan: plan.id, periodEnd: end.toISOString(), phoneLast4: await this.last4(doctorId) });
    return this.result(doctorId, outcome, 0, now);
  }

  /** Ends every open grant of the account now. Allowed with grants off too: a grant can always be taken back. */
  async revoke(adminId: string, doctorId: string, reason: string, now = new Date()): Promise<AdminGrantResult> {
    if (!(await this.directory.exists(doctorId))) throw new AppError('NOT_FOUND', 'No such doctor.');
    const ended = await this.grants.revokeAll({ doctorId, now, by: { adminId, reason, traceId: currentTraceId() } });
    if (ended) log.info('BILLING_GRANT_REVOKED', 'an admin ended the grants of an account', { doctorId, adminId, ended, phoneLast4: await this.last4(doctorId) });
    return this.result(doctorId, ended ? 'revoked' : 'none', ended, now);
  }

  private async result(doctorId: string, outcome: AdminGrantResult['outcome'], ended: number, now: Date): Promise<AdminGrantResult> {
    const { entitlement, yourPlan } = await this.checkout.entitlement(doctorId, now);
    return { outcome, ended, entitlement, yourPlan };
  }

  private nameOf(planId: string): string {
    return this.config.plans.find((p) => p.id === planId)?.name ?? planId;
  }

  private async last4(doctorId: string): Promise<string | null> {
    return (await this.directory.contactOf(doctorId))?.phone.slice(-4) ?? null;
  }
}
