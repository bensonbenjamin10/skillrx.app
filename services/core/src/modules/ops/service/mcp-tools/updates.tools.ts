import type { AdminUpdateDetail, AdminUpdateList, AdminUpdateQuestions, ClaimCheck, Me, SecondReading } from '@skillrx/contracts';
import { CORRECTION_MAX, UpdateDocument, updateLines } from '@skillrx/contracts';
import { z } from 'zod';
import { type ApiCaller, callJson, seg } from '../mcp-api';
import { type AdminTool, type PreparedChange, readTool, ToolRefusal, writeTool } from '../mcp-tool-types';
import { shortHash, when } from './shared';

/**
 * Daily updates for admins (ADR-0038): what waits, one update with the check of its claims, and the doctor's sign-off.
 * The same routes and rules as the app's own review screen.
 */
const A = '/v1/admin/updates';
const Id = z.uuid().describe('The update’s id, from list_updates.');
const Hash = z.string().regex(/^[0-9a-f]{64}$/).describe('The hash of the draft you read, from get_update.');
const one = (api: ApiCaller, id: string) => callJson<AdminUpdateDetail>(api, { method: 'GET', path: `${A}/${seg(id)}` });
const STATE: Record<ClaimCheck['state'], string> = { supported: 'In the original', look: 'Read the original', unsourced: 'No original' };
const READING: Record<SecondReading, string> = { running: 'Under way: wait a minute and open it again before signing off', done: 'Done', missing: 'Could not be made: read every line beside the original' };
const after = (id: string) => ({ tool: 'get_update', args: { id } });

/** The whole update as doctors would read and hear it, line by line, so that what is signed off here was on the card. */
const wordsOf = (r: NonNullable<AdminUpdateDetail['review']>) => [...updateLines(r.article), ...r.unseen.filter((x) => x.where.startsWith('Under the note'))];

/** The draft the admin read, or a refusal in words. */
async function reviewed(api: ApiCaller, id: string, hash: string): Promise<AdminUpdateDetail & { review: NonNullable<AdminUpdateDetail['review']> }> {
  const u = await one(api, id);
  if (!u.review) throw new ToolRefusal('MCP_NO_DRAFT', `No draft of “${u.title}” is waiting.`);
  if (u.review.hash !== hash) throw new ToolRefusal('MCP_HASH_CHANGED', `The draft changed since that review: its hash is now ${u.review.hash}. Read the draft again first.`);
  return { ...u, review: u.review };
}

const list = readTool({
  name: 'list_updates',
  title: 'Show daily updates',
  description: 'Daily updates for doctors: drafts waiting for a sign-off, live ones and withdrawn ones, doctors’ questions waiting, and what the content engine did on its last days.',
  capability: 'content.read',
  tier: 'read',
  input: z.object({}),
  async run({ api }) {
    const r = await callJson<AdminUpdateList>(api, { method: 'GET', path: A });
    const drafts = r.updates.filter((u) => u.draft);
    return {
      summary: `${drafts.length} draft${drafts.length === 1 ? '' : 's'} waiting, ${r.updates.filter((u) => u.live && !u.withdrawn).length} live, ${r.questionsWaiting} question${r.questionsWaiting === 1 ? '' : 's'} waiting. The engine is ${r.engine.on ? 'on' : 'off'}.`,
      view: {
        kind: 'card',
        title: 'Daily updates',
        table: {
          columns: ['Update', 'Source', 'Draft', 'Live'],
          rows: r.updates.map((u) => [
            u.title,
            `${u.sourceName}, ${u.publishedOn}`,
            u.draft ? (u.draft.state === 'sentBack' ? `Sent back: ${u.draft.sentBackFor}` : u.draft.look + u.draft.unsourced ? `${u.draft.look + u.draft.unsourced} claims need the original text` : 'Ready to sign off') : '—',
            u.withdrawn ? 'Withdrawn' : u.live ? `v${u.live.version}, ${u.live.checkedBy}` : '—',
          ]),
        },
        notes: r.engine.days.slice(0, 5).map((d) => `Engine, ${d.specialtyId}, ${d.day}: ${d.note || d.state}`),
      },
      data: r,
    };
  },
});

const get = readTool({
  name: 'get_update',
  title: 'Show one daily update',
  description: 'One daily update: the draft that waits, every line of it as doctors would read it, its claims each with the words quoted from the original and what the check says, whether its second reading was made, and the hash a sign-off needs.',
  capability: 'content.read',
  tier: 'read',
  input: z.object({ id: Id }),
  async run({ api }, { id }) {
    const u = await one(api, id);
    const r = u.review;
    const need = r?.claims.filter((c) => c.state !== 'supported').length ?? 0;
    return {
      summary: r ? `“${u.title}”: a draft waits, ${need ? `${need} claims need the original text` : 'every claim is in the original'}${r.secondReading === 'done' ? '' : `; second reading: ${READING[r.secondReading].toLowerCase()}`}.` : `“${u.title}”: no draft waits.`,
      view: {
        kind: 'card',
        title: u.title,
        subtitle: `${u.sourceName}, ${u.publishedOn}`,
        tone: need || (r && r.secondReading !== 'done') ? 'warn' : 'neutral',
        facts: [
          ...(r ? [{ label: 'Second reading', value: READING[r.secondReading] }, { label: 'Hash', value: shortHash(r.hash) }] : []),
          ...(u.live ? [{ label: 'Live', value: `v${u.live.version}, checked by ${u.live.checkedBy}, ${when(u.live.checkedAt)}` }] : []),
          ...(u.withdrawn ? [{ label: 'Withdrawn', value: u.withdrawn.reason }] : []),
        ],
        ...(r ? { table: { columns: ['Part', 'Words', 'Check', 'Words of the original'], rows: [...r.claims.map((c) => ['Claim', c.text, `${STATE[c.state]}${c.state === 'supported' ? '' : `: ${c.why}`}`, c.quote ?? '—']), ...wordsOf(r).map((l) => [`Update, ${l.where}`, l.words, '—', '—'])] } } : {}),
      },
      data: r ? { ...u, review: { hash: r.hash, secondReading: r.secondReading, claims: r.claims, source: r.article.source, words: wordsOf(r) } } : u,
    };
  },
});

const questions = readTool({
  name: 'list_update_questions',
  title: 'Show doctors’ questions about updates',
  description: 'Questions doctors asked a reviewing doctor about a daily update, waiting for an answer; oldest first. The asker is never named.',
  capability: 'content.read',
  tier: 'read',
  input: z.object({}),
  async run({ api }) {
    const r = await callJson<AdminUpdateQuestions>(api, { method: 'GET', path: '/v1/admin/update-questions' });
    return { summary: `${r.questions.length} waiting.`, view: { kind: 'card', title: 'Questions about updates', table: { columns: ['Question', 'Update', 'Asked'], rows: r.questions.map((q) => [q.words, q.title, when(q.askedAt)]) } }, data: r };
  },
});

const importDraft = writeTool({
  name: 'import_update_draft',
  title: 'Save a daily update as a draft',
  description: 'Saves a daily update from its JSON file (content/updates/<slug>.json) as a draft: pass the whole object as "document", exactly as it is. Its claims are checked against their originals. Learners see nothing until a sign-off.',
  capability: 'content.write',
  tier: 'draft',
  input: z.object({ document: z.record(z.string(), z.unknown()) }),
  async prepare({ api }, input): Promise<PreparedChange> {
    const d = UpdateDocument.safeParse(input.document);
    if (!d.success) throw new ToolRefusal('MCP_NOT_AN_UPDATE', `This is not an update yet: ${d.error.issues.slice(0, 8).map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
    const now = (await callJson<AdminUpdateList>(api, { method: 'GET', path: A })).updates.find((u) => u.slug === d.data.slug);
    return {
      headline: `Save “${d.data.title}” as a draft`,
      facts: [{ label: 'Source', value: `${d.data.source.name}, ${d.data.source.publishedOn}` }, { label: 'Specialties', value: d.data.specialties.join(', ') }, { label: 'Claims', value: String(d.data.claims.length) }],
      impact: 'Learners see nothing new until a doctor signs it off.',
      warnings: now?.draft ? ['It replaces the draft that waits now.'] : [],
      undo: 'Discard the draft, or save another in its place.',
      steps: [{ method: 'POST', path: A, body: d.data, label: 'Save and check the draft' }],
      after: { tool: 'list_updates', args: {} },
    };
  },
});

const publish = writeTool({
  name: 'publish_update',
  title: 'Sign off and publish a daily update',
  description: 'The reviewing doctor’s sign-off on a daily update: doctors of its specialty see it at once, with the connected admin named as the checker. Pass the hash from get_update, and in `seen` the ids of the claims marked "Read the original" that the admin says they read in the original themselves. Show the admin get_update first, every line of it, or have them open it in the SkillRx app (Me, Updates to check). Never fill `seen` on your own. When a version is live already, ask the admin if it said something wrong; if so, pass their one line on what was wrong in `correction` (doctors see it on the update), else null.',
  capability: 'content.write',
  tier: 'live',
  input: z.object({ id: Id, hash: Hash, seen: z.array(z.string()).max(500).default([]), correction: z.string().trim().min(10).max(CORRECTION_MAX).nullable().optional() }),
  async prepare({ api }, input): Promise<PreparedChange> {
    const [u, me] = await Promise.all([reviewed(api, input.id, input.hash), callJson<Me>(api, { method: 'GET', path: '/v1/me' })]);
    if (!me.publicName) throw new ToolRefusal('MCP_NO_REVIEWER_NAME', 'The update names who checked it, and your account has no name yet. Set your name in the SkillRx app first.');
    if (u.review.secondReading === 'running') throw new ToolRefusal('MCP_STILL_CHECKING', 'The second reading of this draft is under way. Wait a minute, then read it again with get_update.');
    const bare = u.review.claims.filter((c) => c.state === 'unsourced');
    if (bare.length) throw new ToolRefusal('MCP_NO_ORIGINAL', `Nothing goes out without an original. Still without one: ${bare.map((c) => c.text).join('; ')}.`);
    const left = u.review.claims.filter((c) => c.state === 'look' && !input.seen.includes(c.id));
    if (left.length) throw new ToolRefusal('MCP_READ_FIRST', `Read these in the original first, then pass their ids in seen: ${left.map((c) => `${c.id} (${c.text}: ${c.why})`).join('; ')}.`);
    if (u.live && input.correction === undefined) throw new ToolRefusal('MCP_SAY_IF_WRONG', `Doctors read version ${u.live.version} now. Ask the admin whether it said something wrong: pass their one line on it in correction, or null when only wording or pictures changed.`);
    return {
      headline: `Publish “${u.title}”`,
      facts: [
        { label: 'Doctors will read', value: `Checked by ${me.publicName}` },
        { label: 'For', value: u.specialties.join(', ') },
        { label: 'Second reading', value: READING[u.review.secondReading] },
        { label: 'Version', value: `v${(u.live?.version ?? 0) + 1}`, before: u.live ? `v${u.live.version}` : undefined },
        { label: 'Hash', value: u.review.hash },
        ...(u.live ? [{ label: 'Doctors are told it is corrected', value: input.correction ?? 'No: only wording or pictures changed' }] : []),
        ...(input.seen.length ? [{ label: 'You read in the original', value: u.review.claims.filter((c) => input.seen.includes(c.id)).map((c) => c.text).join('; ') }] : []),
      ],
      impact: 'Doctors of this specialty see it on Today at once.',
      warnings: ['Sign off only if you read every line of it, here or in the app: its drawings and films can only be seen in the app.'],
      undo: 'Withdraw it (withdraw_update), or sign off a corrected draft.',
      steps: [{ method: 'POST', path: `${A}/${seg(u.id)}/publish`, body: { hash: input.hash, seen: input.seen, ...(input.correction === undefined ? {} : { correction: input.correction }) }, label: 'Publish the update' }],
      after: after(u.id),
    };
  },
});

const sendBack = writeTool({
  name: 'send_back_update',
  title: 'Send a daily update back',
  description: 'Sends a draft update back with what to change. The content engine writes its own drafts again on its next run.',
  capability: 'content.write',
  tier: 'draft',
  input: z.object({ id: Id, hash: Hash, reason: z.string().trim().min(5).max(500) }),
  async prepare({ api }, { id, hash, reason }): Promise<PreparedChange> {
    const u = await reviewed(api, id, hash);
    return {
      headline: `Send back “${u.title}”`,
      facts: [{ label: 'What to change', value: reason }],
      impact: u.origin === 'engine' ? 'The engine writes it again on its next run.' : 'It waits until a new draft is saved in its place.',
      warnings: [],
      undo: 'Save the draft again.',
      steps: [{ method: 'POST', path: `${A}/${seg(id)}/send-back`, body: { hash, reason }, label: 'Send it back' }],
      after: after(id),
    };
  },
});

const withdraw = writeTool({
  name: 'withdraw_update',
  title: 'Withdraw a daily update',
  description: 'Takes a live update away from every doctor at once, with a reason. It can come back only with a new sign-off.',
  capability: 'content.write',
  tier: 'live',
  input: z.object({ id: Id, reason: z.string().trim().min(5).max(500) }),
  async prepare({ api }, { id, reason }): Promise<PreparedChange> {
    const u = await one(api, id);
    if (!u.live || u.withdrawn) throw new ToolRefusal('MCP_NOT_LIVE', `“${u.title}” is not live.`);
    return {
      headline: `Withdraw “${u.title}”`,
      facts: [{ label: 'Reason', value: reason }],
      impact: 'No doctor sees it from now on, not even those who saved it.',
      warnings: [],
      undo: 'Save it as a draft again and sign it off.',
      steps: [{ method: 'POST', path: `${A}/${seg(id)}/withdraw`, body: { reason }, label: 'Withdraw the update' }],
      after: after(id),
    };
  },
});

async function waitingQuestion(api: ApiCaller, id: string) {
  const q = (await callJson<AdminUpdateQuestions>(api, { method: 'GET', path: '/v1/admin/update-questions' })).questions.find((x) => x.id === id);
  if (!q) throw new ToolRefusal('MCP_NO_QUESTION', 'That question is not waiting. It may be answered, closed or taken back.');
  return q;
}

const answer = writeTool({
  name: 'answer_update_question',
  title: 'Answer a doctor’s question about an update',
  description: 'The reviewing doctor’s answer to a question from list_update_questions. It stands under the update for every doctor, with the connected admin named. Use the admin’s own words, never your own.',
  capability: 'content.write',
  tier: 'live',
  input: z.object({ id: z.uuid(), words: z.string().trim().min(5).max(1200) }),
  async prepare({ api }, { id, words }): Promise<PreparedChange> {
    const q = await waitingQuestion(api, id);
    return {
      headline: 'Answer a question',
      facts: [{ label: 'Question', value: q.words }, { label: 'About', value: q.title }, { label: 'Answer', value: words }],
      impact: 'Every doctor who opens this update sees the question and your answer. The doctor who asked is not named.',
      warnings: [],
      undo: null,
      steps: [{ method: 'POST', path: `/v1/admin/update-questions/${seg(id)}/answer`, body: { words }, label: 'Post the answer' }],
      after: { tool: 'list_update_questions', args: {} },
    };
  },
});

const closeQuestion = writeTool({
  name: 'close_update_question',
  title: 'Leave a doctor’s question without an answer',
  description: 'For a question from list_update_questions that is not about the update, or cannot be answered here. It stops waiting; only the doctor who asked sees that.',
  capability: 'content.write',
  tier: 'live',
  input: z.object({ id: z.uuid() }),
  async prepare({ api }, { id }): Promise<PreparedChange> {
    const q = await waitingQuestion(api, id);
    return {
      headline: 'Leave a question without an answer',
      facts: [{ label: 'Question', value: q.words }, { label: 'About', value: q.title }],
      impact: 'It stops waiting. The doctor who asked sees that it was read and not answered.',
      warnings: [],
      undo: 'Answer it with answer_update_question and this id.',
      steps: [{ method: 'POST', path: `/v1/admin/update-questions/${seg(id)}/close`, label: 'Close the question' }],
      after: { tool: 'list_update_questions', args: {} },
    };
  },
});

const runEngine = writeTool({
  name: 'run_update_engine',
  title: 'Run the updates engine now',
  description: 'Has the content engine read the sources for one specialty now and write drafts, instead of waiting for tomorrow morning. It only ever leaves drafts.',
  capability: 'content.write',
  tier: 'draft',
  input: z.object({ specialtyId: z.string().regex(/^[a-z-]+$/).default('general-medicine') }),
  async prepare(_ctx, { specialtyId }): Promise<PreparedChange> {
    return {
      headline: `Look for updates in ${specialtyId} now`,
      facts: [{ label: 'Sources', value: 'WHO, ICMR, the FDA, PubMed' }],
      impact: 'At most two new drafts, in a few minutes. Learners see nothing new.',
      warnings: [],
      undo: 'Discard the drafts.',
      steps: [{ method: 'POST', path: '/v1/admin/update-engine/run', body: { specialtyId }, label: 'Start the run' }],
      after: { tool: 'list_updates', args: {} },
    };
  },
});

export const UPDATE_TOOLS: readonly AdminTool[] = [list, get, questions, importDraft, publish, sendBack, withdraw, answer, closeQuestion, runEngine];
