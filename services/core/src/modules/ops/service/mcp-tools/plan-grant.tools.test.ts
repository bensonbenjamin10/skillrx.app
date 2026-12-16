import type { AdminGrantPreview } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { ApiCaller, ApiRequest } from '../mcp-api';
import { ToolRefusal, type WriteTool, type ReadTool } from '../mcp-tool-types';
import { grantEnd, PLAN_GRANT_TOOLS } from './plan-grant.tools';

const DOCTOR = '6f1c1a52-6d1e-4b7e-9a51-0c6a3f6f2a10';
const DAY = 86_400_000;
const soon = (days: number) => new Date(Date.now() + days * DAY).toISOString();
const preview = (over: Partial<AdminGrantPreview> = {}): AdminGrantPreview => ({
  doctorId: DOCTOR,
  displayName: 'Benson',
  phoneLast4: '4321',
  grantsEnabled: true,
  closing: false,
  plans: [
    { id: 'yearly', name: 'Yearly', period: 'year', defaultEndsAt: soon(365) },
    { id: 'monthly', name: 'Monthly', period: 'month', defaultEndsAt: soon(31) },
  ],
  entitlement: { active: false, plan: null, planName: null, periodEnd: null, source: null, willRenew: false },
  yourPlan: null,
  grants: [],
  ...over,
});

/** Answers the preview route with `body` (or an error status), and records every call. */
function api(body: AdminGrantPreview | number): ApiCaller & { seen: ApiRequest[] } {
  const seen: ApiRequest[] = [];
  return {
    seen,
    async call(req) {
      seen.push(req);
      if (typeof body === 'number') return { status: body, body: { error: { code: body === 404 ? 'NOT_FOUND' : 'VALIDATION_FAILED', message: 'x' } } };
      return { status: 200, body };
    },
  };
}
const tool = (name: string) => PLAN_GRANT_TOOLS.find((t) => t.name === name)!;
const prepare = (name: string, input: Record<string, unknown>, on = api(preview())) => (tool(name) as WriteTool).prepare({ api: on, doctorId: 'admin' }, input as never);
const refusal = async (p: Promise<unknown>) => {
  const e = await p.then(() => null, (x: unknown) => x);
  return e instanceof ToolRefusal ? e.code : e;
};
const fact = (facts: Array<{ label: string; value: string; before?: string }>, label: string) => facts.find((f) => f.label === label);

describe('grant_plan', () => {
  it('is a live change the admin confirms on the card, by phone, with a reason', () => {
    const t = tool('grant_plan') as WriteTool;
    expect([t.tier, t.capability]).toEqual(['live', 'doctors.write']);
    expect(t.input.safeParse({ phone: '98765 43210', plan: 'yearly' }).success).toBe(false); // no reason
    expect(t.input.safeParse({ phone: '98765 43210', plan: 'yearly', reason: 'testing premium' }).success).toBe(true);
    expect(t.input.safeParse({ phone: '98765 43210', plan: 'yearly', reason: 'testing', days: 0 }).success).toBe(false);
  });

  it('previews the account, the plan before and after, the dates and the reason; one step by the account id, no phone in it', async () => {
    const shown = preview();
    const on = api(shown);
    const p = await prepare('grant_plan', { phone: '+91 98765 54321', plan: 'Yearly', reason: 'Benson testing on staging' }, on);
    expect(on.seen).toEqual([{ method: 'POST', path: '/v1/admin/plan-grants/preview', body: { phone: '+91 98765 54321' } }]);
    expect(p.headline).toBe('Give Benson (number ending 4321) the Yearly plan');
    expect(fact(p.facts, 'Plan')).toEqual({ label: 'Plan', value: 'Yearly (granted)', before: 'Free' });
    expect(fact(p.facts, 'Phone')?.value).toBe('+•• ••••• •4321');
    expect(fact(p.facts, 'Reason')?.value).toBe('Benson testing on staging');
    expect(p.steps).toHaveLength(1);
    const step = p.steps[0]!;
    expect([step.method, step.path]).toEqual(['POST', `/v1/admin/doctors/${DOCTOR}/plan-grants`]);
    const body = step.body as { grantId: string; plan: string; endsAt: string; reason: string };
    expect([body.plan, body.endsAt, body.reason]).toEqual(['yearly', shown.plans[0]!.defaultEndsAt, 'Benson testing on staging']);
    expect(body.grantId).toMatch(/^[0-9a-f-]{36}$/);
    expect(JSON.stringify(p.steps)).not.toContain('54321');
  });

  it('warns when the account already holds a paid plan or a grant', async () => {
    const paid = preview({
      entitlement: { active: true, plan: 'monthly', planName: 'Monthly', periodEnd: soon(10), source: 'web', willRenew: false },
      yourPlan: { name: 'Monthly', source: 'web', store: null, willRenew: false, paidUntil: soon(10) },
      grants: [{ id: DOCTOR, plan: 'yearly', planName: 'Yearly', periodStart: soon(-1), periodEnd: soon(30) }],
    });
    const p = await prepare('grant_plan', { phone: '9876554321', plan: 'monthly', reason: 'support' }, api(paid));
    expect(p.warnings).toHaveLength(3);
    expect(fact(p.facts, 'Plan')?.before).toMatch(/^Monthly \(paid on the web\), until /);
  });

  it('refuses before any card: no account, not a number, grants off, closing account, unknown plan, a bad end', async () => {
    expect(await refusal(prepare('grant_plan', { phone: '9876554321', plan: 'yearly', reason: 'x y z' }, api(404)))).toBe('MCP_NO_ACCOUNT');
    expect(await refusal(prepare('grant_plan', { phone: '12345', plan: 'yearly', reason: 'x y z' }, api(400)))).toBe('MCP_BAD_PHONE');
    expect(await refusal(prepare('grant_plan', { phone: '9876554321', plan: 'yearly', reason: 'x y z' }, api(preview({ grantsEnabled: false }))))).toBe('MCP_GRANTS_OFF');
    expect(await refusal(prepare('grant_plan', { phone: '9876554321', plan: 'yearly', reason: 'x y z' }, api(preview({ closing: true }))))).toBe('MCP_ACCOUNT_CLOSING');
    expect(await refusal(prepare('grant_plan', { phone: '9876554321', plan: 'lifetime', reason: 'x y z' }))).toBe('MCP_UNKNOWN_PLAN');
    expect(await refusal(prepare('grant_plan', { phone: '9876554321', plan: 'yearly', reason: 'x y z', days: 3, until: '2027-01-01' }))).toBe('MCP_BAD_END');
    expect(await refusal(prepare('grant_plan', { phone: '9876554321', plan: 'yearly', reason: 'x y z', until: '2020-01-01' }))).toBe('MCP_BAD_END');
  });
});

describe('grantEnd', () => {
  const now = new Date('2026-12-16T06:00:00Z');
  it('is the plan’s period by default, days from now, or the end of the named day in India', () => {
    expect(grantEnd({}, '2027-12-16T06:00:00.000Z', now).toISOString()).toBe('2027-12-16T06:00:00.000Z');
    expect(grantEnd({ days: 7 }, 'x', now).toISOString()).toBe('2026-12-23T06:00:00.000Z');
    expect(grantEnd({ until: '2026-12-31' }, 'x', now).toISOString()).toBe('2026-12-31T18:29:59.000Z');
  });
  it('refuses an end that has passed or is more than two years away', () => {
    expect(() => grantEnd({ until: '2026-12-15' }, 'x', now)).toThrow(ToolRefusal);
    expect(() => grantEnd({ until: '2029-01-01' }, 'x', now)).toThrow(/731 days/);
  });
});

describe('revoke_grant and show_doctor_plan', () => {
  it('ends every open grant by the account id, saying what is left; refused when there is none', async () => {
    const held = preview({
      entitlement: { active: true, plan: 'yearly', planName: 'Yearly', periodEnd: soon(365), source: 'grant', willRenew: false },
      yourPlan: { name: 'Yearly', source: 'grant', store: null, willRenew: false, paidUntil: soon(365) },
      grants: [{ id: DOCTOR, plan: 'yearly', planName: 'Yearly', periodStart: soon(-1), periodEnd: soon(365) }],
    });
    const p = await prepare('revoke_grant', { phone: '9876554321', reason: 'done testing' }, api(held));
    expect((tool('revoke_grant') as WriteTool).tier).toBe('live');
    expect(p.steps).toEqual([{ method: 'POST', path: `/v1/admin/doctors/${DOCTOR}/plan-grants/revoke`, body: { reason: 'done testing' }, label: 'End the granted plan' }]);
    expect(fact(p.facts, 'Plan after')).toMatchObject({ value: 'Free', before: expect.stringMatching(/^Yearly \(granted\)/) });
    expect(await refusal(prepare('revoke_grant', { phone: '9876554321', reason: 'done testing' }))).toBe('MCP_NO_GRANT');
  });

  it('shows the plan now, the grants and whether grants are allowed here', async () => {
    const t = tool('show_doctor_plan') as ReadTool;
    const r = await t.run({ api: api(preview({ grantsEnabled: false })), doctorId: 'admin' }, { phone: '9876554321' } as never);
    expect(r.summary).toBe('Benson (number ending 4321): Free. 0 open grants. Grants are off on this server.');
    expect(r.view.badges).toEqual(['Free']);
  });
});
