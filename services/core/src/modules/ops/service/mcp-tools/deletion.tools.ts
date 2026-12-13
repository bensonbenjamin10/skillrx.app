import { randomUUID } from 'node:crypto';
import type { AdminDeletionPreview, AdminErasure, AdminErasures } from '@skillrx/contracts';
import { z } from 'zod';
import { ApiCallError, type ApiCaller, callJson, seg } from '../mcp-api';
import { type AdminTool, type PreparedChange, readTool, ToolRefusal, writeTool } from '../mcp-tool-types';
import { when } from './shared';

/**
 * Account deletion for admins (R1-43 part 3, ADR-0019): what is on record, and a deletion started or withdrawn for a
 * doctor who asked the team from their own number. The same wait and rules as the doctor's own "Delete my account".
 */

const Phone = z.string().trim().min(8).max(20).describe('The doctor’s mobile number as they gave it: 10 digits, or with +91.');
const day = (d: string): string => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-IN', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' });
const STATE: Record<AdminErasure['state'], string> = {
  pending: 'Waiting for its date',
  held: 'Held: the account is an admin’s',
  erasing: 'Deleted, final sweep to come',
  overdue: 'Final sweep is failing',
  finished: 'Deleted',
};
const who = (name: string | null, last4: string): string => `${name ?? 'A doctor with no name yet'} (number ending ${last4})`;

/** The account behind the number and what its delete screen would say; a plain refusal when no account has it. */
async function find(api: ApiCaller, phone: string): Promise<AdminDeletionPreview> {
  try {
    return await callJson<AdminDeletionPreview>(api, { method: 'POST', path: '/v1/admin/account-deletions/preview', body: { phone } });
  } catch (e) {
    if (e instanceof ApiCallError && e.status === 404) throw new ToolRefusal('MCP_NO_ACCOUNT', 'No SkillRx account has this number. Check the number with the doctor.');
    if (e instanceof ApiCallError && e.status === 400) throw new ToolRefusal('MCP_BAD_PHONE', 'That is not a mobile number. Give the 10 digits, or the number with +91.');
    throw e;
  }
}

const list = readTool({
  name: 'list_account_deletions',
  title: 'Show account deletions',
  description:
    'Doctors’ requests to delete their SkillRx account: those waiting for their date, any held because the account is an admin’s, those being deleted, and those finished in the last 30 days.',
  capability: 'ops.read',
  tier: 'read',
  input: z.object({}),
  async run({ api }) {
    const r = await callJson<AdminErasures>(api, { method: 'GET', path: '/v1/admin/account-deletions' });
    const open = r.erasures.filter((e) => e.state !== 'finished');
    const stuck = r.erasures.filter((e) => e.state === 'held' || e.state === 'overdue');
    return {
      summary: `${open.length} open, ${r.erasures.length - open.length} finished in the last 30 days.${stuck.length ? ` ${stuck.length} need attention.` : ''}`,
      view: {
        kind: 'card',
        title: 'Account deletions',
        subtitle: r.windowDays ? `An account is deleted ${r.windowDays} days after the request` : 'An account is deleted as soon as it is requested',
        tone: stuck.length ? 'warn' : 'neutral',
        table: {
          columns: ['Doctor', 'Asked', 'Deleted on', 'State'],
          rows: r.erasures.map((e) => [e.doctor ? who(e.doctor.displayName, e.doctor.phoneLast4) : 'Deleted account', `${when(e.requestedAt)}${e.requestedBy === 'admin' ? ' (by an admin)' : ''}`, day(e.dueOn), STATE[e.state]]),
        },
        notes: [
          ...(r.erasures.length ? [] : ['No requests on record.']),
          ...(stuck.some((e) => e.state === 'held') ? ['Held: remove the number from the admin list, and the deletion goes on by itself.'] : []),
          ...(stuck.some((e) => e.state === 'overdue') ? ['Final sweep failing: the account is already deleted; tell the developers (log code ERASURE_PASS_FAILED).'] : []),
        ],
      },
      data: r,
    };
  },
});

const start = writeTool({
  name: 'delete_doctor_account',
  title: 'Delete a doctor’s account',
  description:
    'Starts the deletion of a doctor’s SkillRx account, for a doctor who asked the team for it FROM THAT NUMBER. Give the number. They are signed out everywhere at once and the account is deleted after the usual wait (they can still sign in and keep it until then). The admin confirms on the card.',
  capability: 'doctors.write',
  tier: 'live',
  input: z.object({ phone: Phone }),
  async prepare({ api }, input): Promise<PreparedChange> {
    const p = await find(api, input.phone);
    const d = p.deletion;
    const name = who(p.displayName, p.phoneLast4);
    if (d.duties) throw new ToolRefusal('MCP_ADMIN_ACCOUNT', `${name} is an admin account. Remove its admin role first; then it can be deleted.`);
    if (d.request) throw new ToolRefusal('MCP_ALREADY_ASKED', `${name} is already set to be deleted on ${day(d.request.dueOn)}.`);
    const atOnce = d.windowDays === 0;
    const plan = d.plan;
    return {
      headline: `Delete the account of ${name}`,
      tier: atOnce ? 'irreversible' : 'live',
      facts: [
        { label: 'Doctor', value: name },
        { label: 'Signed out everywhere', value: 'At once' },
        { label: 'Deleted', value: atOnce ? 'At once' : `On ${day(d.wouldBeDueOn)} (${d.windowDays} days)` },
        { label: 'Plan', value: plan ? `${plan.name}, paid until ${when(plan.paidUntil)}` : 'None' },
        { label: 'Account id', value: p.doctorId },
      ],
      impact: atOnce
        ? 'Their name, number, progress, answers, saved items and questions to Rx are deleted now. Records of payments are kept without their name or number.'
        : 'They are signed out on every device now. Until the date they can sign in and keep the account; then their name, number, progress, answers, saved items and questions to Rx are deleted. Records of payments are kept without their name or number.',
      warnings: [
        'Only do this when the doctor asked for it from this number.',
        ...(plan?.source === 'store' && plan.willRenew ? ['Their store subscription keeps charging until they cancel it in the store. Tell them.'] : []),
        ...(plan?.source === 'web' ? ['Time left on their plan is not refunded.'] : []),
        ...(atOnce ? ['This cannot be undone.'] : []),
      ],
      undo: atOnce ? null : `Until ${day(d.wouldBeDueOn)}: keep_doctor_account, or the doctor signs in and taps “Keep my account”.`,
      steps: [{ method: 'POST', path: `/v1/admin/doctors/${seg(p.doctorId)}/deletion`, body: { requestId: randomUUID() }, label: 'Record the request and sign them out' }],
      after: { tool: 'list_account_deletions', args: {} },
    };
  },
});

const keep = writeTool({
  name: 'keep_doctor_account',
  title: 'Keep a doctor’s account',
  description: 'Withdraws a request to delete a doctor’s account while it is still waiting for its date. Give the number. The doctor signs in again as usual; nothing was deleted.',
  capability: 'doctors.write',
  tier: 'draft',
  input: z.object({ phone: Phone }),
  async prepare({ api }, input): Promise<PreparedChange> {
    const p = await find(api, input.phone);
    const name = who(p.displayName, p.phoneLast4);
    const request = p.deletion.request;
    if (!request) throw new ToolRefusal('MCP_NOT_ASKED', `${name} is not set to be deleted, so there is nothing to withdraw.`);
    return {
      headline: `Keep the account of ${name}`,
      facts: [
        { label: 'Doctor', value: name },
        { label: 'Was to be deleted', value: `On ${day(request.dueOn)}` },
        { label: 'Asked', value: when(request.requestedAt) },
      ],
      impact: 'The request is withdrawn and nothing is deleted. They were signed out when it was made, so they sign in again.',
      warnings: [],
      undo: 'Start the deletion again with delete_doctor_account (it gets a new date).',
      steps: [{ method: 'POST', path: `/v1/admin/doctors/${seg(p.doctorId)}/deletion/keep`, label: 'Withdraw the request' }],
      after: { tool: 'list_account_deletions', args: {} },
    };
  },
});

export const DELETION_TOOLS: AdminTool[] = [list, start, keep];
