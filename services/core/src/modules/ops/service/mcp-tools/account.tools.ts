import { type AdminDoctor, type AiProbeResponse, DoctorCredentials, type HealthResponse, type Me, type OnboardingOptions } from '@skillrx/contracts';
import { z } from 'zod';
import { callJson, seg } from '../mcp-api';
import { type AdminTool, type PreparedChange, readTool, writeTool } from '../mcp-tool-types';

/** A phone as the card shows it: the country code and the last four digits. */
export const maskPhone = (p: string): string => `${p.slice(0, 3)} ••••• •${p.slice(-4)}`;

const whoAmI = readTool({
  name: 'who_am_i',
  title: 'Who am I connected as',
  description: 'Shows the SkillRx account this connection acts as: name, the name a sign-off puts on the trust line, credentials and role.',
  capability: 'ops.read',
  tier: 'read',
  input: z.object({}),
  async run({ api }) {
    const me = await callJson<Me>(api, { method: 'GET', path: '/v1/me' });
    return {
      summary: `Connected as ${me.displayName ?? 'an unnamed account'} (${me.role}).`,
      view: {
        kind: 'card',
        title: me.displayName ?? 'No name yet',
        subtitle: 'Your SkillRx account',
        badges: [me.role === 'admin' ? 'Admin' : 'Doctor'],
        facts: [
          { label: 'Trust line name', value: me.publicName ?? 'None: set your name in the SkillRx app before signing off' },
          { label: 'Credentials', value: me.credentials ?? '—' },
          { label: 'Phone', value: maskPhone(me.phone) },
          { label: 'Account id', value: me.id },
        ],
      },
      data: { id: me.id, displayName: me.displayName, publicName: me.publicName, credentials: me.credentials, role: me.role },
    };
  },
});

const onboardingOptions = readTool({
  name: 'list_onboarding_options',
  title: 'Show onboarding options',
  description: 'What onboarding offers doctors: stages, specialties (with their spine textbook), target exams with their usual calendar, and daily times.',
  capability: 'ops.read',
  tier: 'read',
  input: z.object({}),
  async run({ api }) {
    const o = await callJson<OnboardingOptions>(api, { method: 'GET', path: '/v1/onboarding/options' });
    const cal = (e: OnboardingOptions['exams'][number]) =>
      e.status === 'announced' ? `announced ${e.announcedDate}` : e.calendar.kind === 'months' ? `usually month ${e.calendar.months.join(', ')}` : `rolling, ~${e.calendar.leadMonths} months`;
    return {
      summary: `${o.segments.length} stages, ${o.specialties.length} specialties, ${o.exams.length} exams.`,
      view: {
        kind: 'card',
        title: 'Onboarding options',
        facts: [
          { label: 'Stages', value: o.segments.map((s) => s.title).join(' · ') },
          { label: 'Specialties', value: o.specialties.map((s) => `${s.name} (${s.textbook})`).join(' · ') },
          { label: 'Daily time', value: o.dailyMinutes.map((m) => `${m} min`).join(' · ') },
        ],
        table: { columns: ['Exam', 'Stages', 'Date'], rows: o.exams.map((e) => [e.name, e.segments.join(', '), cal(e)]) },
      },
      data: o,
    };
  },
});

const health = readTool({
  name: 'check_health',
  title: 'Check the API’s health',
  description: 'Whether this SkillRx API (the environment the connector is on, e.g. staging) is up and can reach its database, and which build it runs.',
  capability: 'ops.read',
  tier: 'read',
  input: z.object({}),
  async run({ api }) {
    const h = await callJson<HealthResponse>(api, { method: 'GET', path: '/v1/health' });
    const ok = h.status === 'ok';
    return {
      summary: ok ? `Healthy: database up, build ${h.version}.` : `Degraded: database ${h.database}, build ${h.version}.`,
      view: { kind: 'card', title: ok ? 'All good' : 'Something is wrong', tone: ok ? 'good' : 'danger', facts: [{ label: 'Database', value: h.database }, { label: 'Build', value: h.version }] },
      data: h,
    };
  },
});

const checkAi = readTool({
  name: 'check_ai',
  title: 'Check Rx’s AI',
  description: 'Whether Rx’s AI model (Gemini) and search’s embedding model answer on this SkillRx API: one tiny test call each, kept for a minute. Says which models answered and how fast, or why not.',
  capability: 'ops.read',
  tier: 'read',
  input: z.object({}),
  async run({ api }) {
    const p = await callJson<AiProbeResponse>(api, { method: 'GET', path: '/v1/admin/ai/probe' });
    const why = !p.configured ? 'No AI key is set on this deployment' : (p.code ?? 'unknown');
    return {
      summary: `${p.ok ? `Rx's AI answered (${p.model}, ${p.latencyMs} ms).` : `Rx's AI did not answer: ${why}.`}${p.embed && !p.embed.ok ? ` Search's model did not answer: ${p.embed.code ?? 'unknown'}.` : ''}`,
      view: {
        kind: 'card',
        title: p.ok ? 'Rx’s AI answers' : 'Rx’s AI is not answering',
        tone: !p.ok ? 'danger' : p.embed && !p.embed.ok ? 'warn' : 'good',
        facts: [
          ...(p.ok ? [{ label: 'Model', value: p.model ?? '—' }, { label: 'Answered in', value: `${p.latencyMs} ms` }] : [{ label: 'Why', value: why }]),
          ...(p.embed ? [{ label: 'Search model', value: p.embed.ok ? `${p.embed.model ?? '—'}, ${p.embed.latencyMs} ms` : `not answering: ${p.embed.code ?? 'unknown'}` }] : []),
        ],
      },
      data: p,
    };
  },
});

const setCredentials = writeTool({
  name: 'set_doctor_credentials',
  title: 'Set a doctor’s credentials',
  description:
    'Sets (or clears, with null) the credentials shown after a doctor’s name on trust lines they sign ("MD", "MD, DNB"). Leave doctorId out to set your own. Notes already live keep the name they were signed with.',
  capability: 'doctors.write',
  tier: 'draft',
  input: z.object({ doctorId: z.uuid().optional(), credentials: DoctorCredentials.nullable() }),
  async prepare({ api, doctorId: self }, input): Promise<PreparedChange> {
    const id = input.doctorId ?? self;
    // Who, and what they have now, from identity's own admin route: the card names the doctor, never just an id.
    const doctor = await callJson<AdminDoctor>(api, { method: 'GET', path: `/v1/admin/doctors/${seg(id)}` });
    const mine = id === self;
    const name = doctor.displayName ?? 'a doctor with no name yet';
    const next = input.credentials;
    return {
      headline: `${next ? 'Set' : 'Clear'} credentials for ${mine ? 'you' : name}`,
      facts: [
        { label: 'Doctor', value: mine ? `${name} (you)` : name },
        { label: 'Credentials', value: next ?? '(none)', before: doctor.credentials ?? '(none)' },
        ...(doctor.displayName ? [{ label: 'Trust line will read', value: next ? `${doctor.displayName}, ${next}` : doctor.displayName }] : []),
        { label: 'Account id', value: doctor.id },
      ],
      impact: `${mine ? 'Your' : 'Their'} next sign-offs carry this name. Notes already live keep the name they were signed with.`,
      warnings: doctor.displayName ? [] : [`${mine ? 'You have' : 'This doctor has'} no name yet; it is set in the SkillRx app.`],
      undo: doctor.credentials ? `Set “${doctor.credentials}” again.` : 'Clear the credentials again.',
      steps: [{ method: 'PUT', path: `/v1/admin/doctors/${seg(id)}/credentials`, body: { credentials: next }, label: 'Save credentials' }],
      after: mine ? { tool: 'who_am_i', args: {} } : undefined,
    };
  },
});

export const ACCOUNT_TOOLS: AdminTool[] = [whoAmI, onboardingOptions, health, checkAi, setCredentials];
