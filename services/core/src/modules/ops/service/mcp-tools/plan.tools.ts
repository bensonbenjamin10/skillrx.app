import { WEEKS_SAY_PER_DAY, WEEKS_SAY_TEXT_MAX, WEEKS_SAY_TURNS, type WeeksSaid, type WeeksSaidResponse, type WeeksSettings } from '@skillrx/contracts';
import { z } from 'zod';
import { ApiCallError, callJson } from '../mcp-api';
import { type AdminTool, type ReadResult, readTool } from '../mcp-tool-types';

/**
 * Try Plan with Rx as the connected admin (ADR-0018, allowed by ADR-0015's rule for a tool that spends): type what
 * a doctor would, and see what Rx read it as, against the real model and the admin's own plan. It calls the doctor's
 * own route, so the minute's and the day's limits apply to the admin as to anyone. Rx only proposes: nothing is
 * applied, here or there.
 */
const Line = z.string().trim().min(2).max(WEEKS_SAY_TEXT_MAX);
const TITLE: Record<WeeksSaid['kind'], string> = {
  preview: 'Rx read a change',
  ask: 'Rx asks one more thing',
  goal: 'Rx: that is your goal, not your weeks',
  cannot: 'Rx cannot change that',
  busy: 'Rx is busy',
  unavailable: 'Rx did not answer',
};

/** The settings in a line: "Tue 15 to Thu 17 Dec: 15 min; first: Neurology". */
export function settingsLine(s: WeeksSettings): string {
  const days = s.days.map((d) => `${d.from === d.to ? d.from : `${d.from} to ${d.to}`}: ${d.minutes === 0 ? 'off' : `${d.minutes} min`}`);
  const first = s.first ? [`first: ${s.first.kind === 'part' ? s.first.title : s.first.slug}`] : [];
  return [...days, ...first].join('; ') || 'nothing set';
}

/** What Rx answered, as a card. Pure. Every sentence in it is the server's own (the model writes none). */
export function saidCard(said: WeeksSaid, text: string, seconds: string): ReadResult {
  const facts: Array<{ label: string; value: string }> = [{ label: 'Took', value: `${seconds} s` }];
  const notes: string[] = [];
  let line: string;
  if (said.kind === 'preview') {
    const p = said.preview;
    line = p.line ?? '';
    facts.push(
      { label: 'Proposal', value: settingsLine(said.settings) },
      { label: 'Those days', value: p.days ? `${p.days.count}: ${p.days.label}${said.occasion ? ` (${said.occasion})` : ''}` : '—' },
      { label: 'To apply', value: p.changed ? 'yes' : `nothing (${p.reason})` },
      { label: 'Path done', value: p.effect.finishBefore === p.effect.finishAfter ? (p.effect.finishAfter ?? '—') : `${p.effect.finishBefore ?? '—'} → ${p.effect.finishAfter ?? '—'}` },
      { label: 'Topics that move', value: String(p.movesSummary?.count ?? 0) },
    );
    if (p.alternative) notes.push(`The app asks first: ${p.alternative.lead} ${p.alternative.line}`);
  } else if (said.kind === 'ask') {
    line = said.line;
    facts.push({ label: 'Missing', value: said.missing }, { label: 'Chips', value: said.choices.map((c) => c.label).join(' · ') || (said.missing === 'days' ? 'none (the app opens question 1)' : 'none (the app opens question 2)') });
    if (said.missing === 'minutes') facts.push({ label: 'Days she named', value: said.days.map((d) => (d.from === d.to ? d.from : `${d.from} to ${d.to}`)).join('; ') });
    notes.push(...said.choices.map((c) => `${c.label}: ${settingsLine(c.settings)}`));
  } else if (said.kind === 'goal') {
    line = said.line;
    facts.push({ label: 'Part of the goal', value: said.field }, { label: 'Month and year', value: said.month ? `${said.month}/${said.year}` : '—' });
  } else if (said.kind === 'cannot') {
    line = said.line;
    facts.push({ label: 'Why', value: said.reason }, { label: 'Offers', value: said.offers.map((o) => o.label).join(' · ') || '—' });
  } else if (said.kind === 'busy') {
    line = `${said.line} ${said.note}`;
    facts.push({ label: 'Limit', value: said.today ? `the day’s ${WEEKS_SAY_PER_DAY} requests are used` : 'too many in one minute' });
  } else {
    line = said.line;
  }
  return {
    summary: `${TITLE[said.kind]} in ${seconds} s: ${line}`,
    view: { kind: 'card', title: TITLE[said.kind], subtitle: text.length > 120 ? `${text.slice(0, 119)}…` : text, tone: said.kind === 'preview' ? 'good' : said.kind === 'busy' || said.kind === 'unavailable' ? 'warn' : 'neutral', facts, notes: [`Rx says: ${line}`, ...notes, 'Nothing was applied: Rx only proposes.'] },
    data: { said, seconds: Number(seconds) },
  };
}

const tryPlanWithRx = readTool({
  name: 'try_plan_with_rx',
  title: 'Try Plan with Rx',
  description: `Types one request into Plan with Rx as you (“I’m on nights Tue to Thu next week, only 15 minutes”), with the real model and your own plan, and shows what Rx read it as: the proposal and its preview, the one thing it asks, or why it cannot. Give earlier lines of the same conversation as turns (at most ${WEEKS_SAY_TURNS}) to try a follow-up. It is a real request: it uses one of your own ${WEEKS_SAY_PER_DAY} plan readings for today. Nothing is applied to your plan, and nothing a learner sees changes. You need a finished setup in the app (a goal and a daily time).`,
  capability: 'content.read',
  tier: 'read',
  spends: true,
  input: z.object({ text: Line, turns: z.array(Line).max(WEEKS_SAY_TURNS).optional() }),
  async run({ api }, input) {
    const started = Date.now();
    try {
      const { said } = await callJson<WeeksSaidResponse>(api, { method: 'POST', path: '/v1/path/weeks/say', body: { text: input.text, ...(input.turns?.length ? { turns: input.turns } : {}) } });
      return saidCard(said, input.text, ((Date.now() - started) / 1000).toFixed(1));
    } catch (e) {
      // An admin who never finished the app's setup has no plan for Rx to change.
      if (e instanceof ApiCallError && e.status === 400 && !e.issues.length)
        return { summary: 'You have no plan of your own yet, so Rx has nothing to change.', view: { kind: 'card', title: 'No plan to try this on', tone: 'warn', facts: [], notes: ['Finish the setup in the SkillRx app (your stage, your exam and a daily time), then try again. Nothing was counted.'] }, data: { said: null } };
      throw e;
    }
  },
});

export const PLAN_TOOLS: AdminTool[] = [tryPlanWithRx];
