import { randomUUID } from 'node:crypto';
import { AdminGrantReason, GRANT_MAX_DAYS, type AdminGrantPreview } from '@skillrx/contracts';
import { z } from 'zod';
import { ApiCallError, type ApiCaller, callJson, seg } from '../mcp-api';
import { type AdminTool, type PreparedChange, readTool, ToolRefusal, writeTool } from '../mcp-tool-types';
import { when } from './shared';

/**
 * Plans an admin gives to an account (R1-185): for testing on a server with no payment gateway (Benson, 16 Dec 2026).
 * The grant is billing's (`POST /v1/admin/doctors/:id/plan-grants`), an entitlement the app treats as a paid plan, and
 * `revoke_grant` ends it. Off in production unless the server allows it (GRANTS_OFF), refused before any card.
 */

const DAY_MS = 86_400_000;
const Phone = z.string().trim().min(1).max(40).describe('The account’s mobile number: 10 digits, or with + and the country code.');
const Reason = AdminGrantReason.describe('Why, in a few words (kept with the grant): e.g. "Benson testing premium on staging".');
const who = (p: Pick<AdminGrantPreview, 'displayName' | 'phoneLast4'>): string => `${p.displayName ?? 'An account with no name yet'} (number ending ${p.phoneLast4})`;
const masked = (last4: string): string => `+•• ••••• •${last4}`;

/** What the account has now, in one line ("Yearly (grant), until 16 Dec 2027"). */
function planNow(p: AdminGrantPreview): string {
  const y = p.yourPlan;
  if (!y && !p.entitlement.active) return 'Free';
  const name = y?.name ?? p.entitlement.planName ?? p.entitlement.plan ?? 'A plan';
  const source = { web: 'paid on the web', store: 'from the store', grant: 'granted' }[y?.source ?? p.entitlement.source ?? 'grant'];
  return `${name} (${source}), until ${when(y?.paidUntil ?? p.entitlement.periodEnd)}`;
}

/** The account behind the number; a plain refusal when there is none (nothing is created). */
async function find(api: ApiCaller, phone: string): Promise<AdminGrantPreview> {
  try {
    return await callJson<AdminGrantPreview>(api, { method: 'POST', path: '/v1/admin/plan-grants/preview', body: { phone } });
  } catch (e) {
    if (e instanceof ApiCallError && e.status === 404) throw new ToolRefusal('MCP_NO_ACCOUNT', 'No SkillRx account has this number. The person signs up in the app first.');
    if (e instanceof ApiCallError && e.status === 400) throw new ToolRefusal('MCP_BAD_PHONE', 'That is not a mobile number. Give the 10 digits, or the number with + and its country code.');
    throw e;
  }
}

/** The grant's end: `until` (the end of that day in India), `days` from now, or one period of the plan. */
export function grantEnd(input: { days?: number; until?: string }, defaultEndsAt: string, now: Date): Date {
  if (input.days !== undefined && input.until !== undefined) throw new ToolRefusal('MCP_BAD_END', 'Give the number of days or the end date, not both.');
  const end = input.until !== undefined ? new Date(`${input.until}T23:59:59.000+05:30`) : input.days !== undefined ? new Date(now.getTime() + input.days * DAY_MS) : new Date(defaultEndsAt);
  if (end <= now) throw new ToolRefusal('MCP_BAD_END', 'The end date has passed. Give a date after today.');
  if (end.getTime() - now.getTime() > GRANT_MAX_DAYS * DAY_MS) throw new ToolRefusal('MCP_BAD_END', `A grant runs for ${GRANT_MAX_DAYS} days at most.`);
  return end;
}

const show = readTool({
  name: 'show_doctor_plan',
  title: 'Show an account’s plan',
  description: 'What plan the account with this number has now (free, paid, or granted by an admin), its open grants, and whether this server allows grants.',
  capability: 'ops.read',
  tier: 'read',
  input: z.object({ phone: Phone }),
  async run({ api }, input) {
    const p = await find(api, input.phone);
    return {
      summary: `${who(p)}: ${planNow(p)}. ${p.grants.length} open grant${p.grants.length === 1 ? '' : 's'}.${p.grantsEnabled ? '' : ' Grants are off on this server.'}`,
      view: {
        kind: 'card',
        title: who(p),
        subtitle: 'Plan',
        tone: p.entitlement.active ? 'good' : 'neutral',
        badges: [p.entitlement.active ? 'Premium' : 'Free'],
        facts: [
          { label: 'Plan now', value: planNow(p) },
          { label: 'Phone', value: masked(p.phoneLast4) },
          { label: 'Grants on this server', value: p.grantsEnabled ? 'Allowed' : 'Off' },
        ],
        table: p.grants.length ? { columns: ['Granted plan', 'From', 'Until'], rows: p.grants.map((g) => [g.planName, when(g.periodStart), when(g.periodEnd)]) } : undefined,
      },
      data: { doctorId: p.doctorId, entitlement: p.entitlement, yourPlan: p.yourPlan, grants: p.grants, grantsEnabled: p.grantsEnabled },
    };
  },
});

const grant = writeTool({
  name: 'grant_plan',
  title: 'Give an account a plan',
  description:
    'Gives the account with this number a plan (e.g. yearly or monthly) without payment, for testing: from the moment the admin confirms until the end date shown on the card (the plan’s period from when the card is made, unless `days` or `until`, a date, YYYY-MM-DD, India time, says otherwise). Needs a reason. The app treats it as a paid plan; revoke_grant ends it. Refused where the server does not allow grants (production). The admin confirms on the card.',
  capability: 'doctors.write',
  tier: 'live',
  input: z.object({
    phone: Phone,
    plan: z.string().trim().min(1).max(40).describe('The plan id, e.g. "yearly" or "monthly".'),
    days: z.number().int().min(1).max(GRANT_MAX_DAYS).optional(),
    until: z.iso.date().optional(),
    reason: Reason,
  }),
  async prepare({ api }, input): Promise<PreparedChange> {
    const p = await find(api, input.phone);
    if (!p.grantsEnabled) throw new ToolRefusal('MCP_GRANTS_OFF', 'Plan grants are switched off on this server (production). Nothing was granted.');
    if (p.closing) throw new ToolRefusal('MCP_ACCOUNT_CLOSING', `${who(p)} is set to be deleted, so nothing is granted to it.`);
    const plan = p.plans.find((x) => x.id === input.plan.toLowerCase());
    if (!plan) throw new ToolRefusal('MCP_UNKNOWN_PLAN', `There is no plan "${input.plan}". The plans are: ${p.plans.map((x) => x.id).join(', ')}.`);
    const end = grantEnd(input, plan.defaultEndsAt, new Date());
    const paid = p.yourPlan && p.yourPlan.source !== 'grant';
    return {
      headline: `Give ${who(p)} the ${plan.name} plan`,
      tierLabel: 'The account gets the plan as soon as you confirm',
      facts: [
        { label: 'Account', value: who(p) },
        { label: 'Phone', value: masked(p.phoneLast4) },
        { label: 'Plan', value: `${plan.name} (granted)`, before: planNow(p) },
        { label: 'From', value: 'When you confirm' },
        { label: 'Until', value: when(end.toISOString()) },
        { label: 'Reason', value: input.reason },
      ],
      impact: 'They read without the daily limit until the end date, on every device, as with a paid plan. No money is taken and nothing renews. A plan they buy on the web meanwhile starts only after the grant ends.',
      warnings: [
        'Only for testing or support: this plan is not paid for. Check the name and the last four digits are the person you mean.',
        ...(paid ? [`They already have ${planNow(p)}. The grant runs beside it; a later purchase starts after the grant ends.`] : []),
        ...(p.grants.length ? [`They already have ${p.grants.length} open grant${p.grants.length === 1 ? '' : 's'}; revoke_grant ends all of them.`] : []),
      ],
      undo: 'revoke_grant ends it at once.',
      steps: [
        { method: 'POST', path: `/v1/admin/doctors/${seg(p.doctorId)}/plan-grants`, body: { grantId: randomUUID(), plan: plan.id, endsAt: end.toISOString(), reason: input.reason }, label: `Grant ${plan.name}` },
      ],
    };
  },
});

const revoke = writeTool({
  name: 'revoke_grant',
  title: 'End an account’s granted plan',
  description:
    'Ends, now, every plan an admin granted to the account with this number (grant_plan). Plans the person paid for are not touched. Needs a reason. The admin confirms on the card.',
  capability: 'doctors.write',
  tier: 'live',
  input: z.object({ phone: Phone, reason: Reason }),
  async prepare({ api }, input): Promise<PreparedChange> {
    const p = await find(api, input.phone);
    if (!p.grants.length) throw new ToolRefusal('MCP_NO_GRANT', `${who(p)} has no granted plan to end. Plan now: ${planNow(p)}.`);
    const paid = p.yourPlan && p.yourPlan.source !== 'grant';
    return {
      headline: `End the granted plan of ${who(p)}`,
      tierLabel: 'The account loses the granted plan as soon as you confirm',
      facts: [
        { label: 'Account', value: who(p) },
        { label: 'Phone', value: masked(p.phoneLast4) },
        { label: 'Ends', value: p.grants.map((g) => `${g.planName}, until ${when(g.periodEnd)}`).join('; ') },
        { label: 'Plan after', value: paid ? 'Their paid plan' : 'Free', before: planNow(p) },
        { label: 'Reason', value: input.reason },
      ],
      impact: paid ? 'The granted plan ends now; the plan they paid for goes on.' : 'They are back on free reading (the daily limit) now.',
      warnings: [],
      undo: 'grant_plan gives a plan again.',
      steps: [{ method: 'POST', path: `/v1/admin/doctors/${seg(p.doctorId)}/plan-grants/revoke`, body: { reason: input.reason }, label: 'End the granted plan' }],
    };
  },
});

export const PLAN_GRANT_TOOLS: AdminTool[] = [show, grant, revoke];
