import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { addDays, readingDate, TERMS_VERSION, WEEKS_SAY_PER_DAY } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AI, type AiPort, type AiRequest } from '../src/modules/ai';
import { dayWord } from '../src/modules/path/domain/weeks-view';
import { SAY_PER_MINUTE } from '../src/modules/path/service/weeks-say.service';
import { buildTestApp } from '../src/test-app';
import { pack, withoutPictures } from './fixtures/packs';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91941${run.slice(1)}`;
const phones = { meera: `+91942${run.slice(1)}`, asha: `+91943${run.slice(1)}`, fresh: `+91944${run.slice(1)}`, noor: `+91945${run.slice(1)}` };
// An Obstetrics book, so other suites' fixtures in the same database stay out of its map.
const book = `say-book-${run}`;
const A = '/v1/admin/content';
const NOTES = ['community-acquired-pneumonia', 'infective-endocarditis', 'acute-kidney-injury', 'diabetic-ketoacidosis'];
const W = '/v1/path/weeks';

/** The model's reply to each request, in order; a string is a failure code, a function sees the prompt. */
const says: Array<Json | string> = [];
const asked: AiRequest[] = [];
const BLANK = { kind: 'change', days: [], first: 'keep', firstKey: null, occasion: 'none', missing: 'none', guesses: [], saidMinutes: 'none', goal: 'none', month: null, year: null, cannot: 'none' };
const fakeAi: AiPort = {
  embed: async (r) => ({ ok: true, vectors: r.texts.map(() => Array.from({ length: 768 }, () => 0.01)), model: 'fake' }),
  generate: async (r) => {
    if (r.purpose !== 'plan.rx') return { ok: false, code: 'AI_UNAVAILABLE' };
    asked.push(r);
    const say = says.shift();
    if (say === undefined) throw new Error('the test queued no reply for this request');
    return typeof say === 'string' ? { ok: false, code: say as 'AI_TIMEOUT' } : { ok: true, text: JSON.stringify(say), model: 'fake', usage: { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 } };
  },
};

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
const token: Record<string, string> = {};
const id: Record<string, string> = {};
let T = '';
const day = (n: number) => addDays(T, n);

const call = async (method: Method, path: string, body?: unknown, bearer = token.meera) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: bearer ? { authorization: `Bearer ${bearer}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (p: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  return (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const publish = async (name: string) => {
  const d = withoutPictures(pack(name));
  d.topic.book = book;
  d.drafting.draftedAt = new Date().toISOString();
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  expect((await call('POST', `${A}/topics/${d.topic.slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Reviewed.' }, admin)).status).toBe(200);
};
/** She types; the model answers `reply`. */
const say = async (text: string, reply: Json | string, more: Json = {}, who = 'meera') => {
  says.push(typeof reply === 'string' ? reply : { ...BLANK, ...reply });
  const r = await call('POST', `${W}/say`, { text, ...more }, token[who]);
  expect(r.status, JSON.stringify(r.json)).toBe(200);
  return r.json.said as Json;
};
const weeks = async (who = 'meera') => (await call('GET', W, undefined, token[who])).json.weeks as Json;
const count = async (who: string) => (await sql`select day::text, count from path.plan_says where doctor_id = ${id[who]!}`)[0] as Json | undefined;

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  await sql`update content.topics set live_version_id = null, withdrawn_at = now()
    where slug in ${sql(NOTES)}
       or chapter_id in (select c.id from content.chapters c join content.books b on b.id = c.book_id where b.specialty_id = 'obgyn')`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] }, [{ token: AI, value: fakeAi }]);
  admin = await signIn(adminPhone);
  for (const [who, phone] of Object.entries(phones)) {
    token[who] = await signIn(phone);
    id[who] = (await call('GET', '/v1/me', undefined, token[who])).json.id as string;
  }
  T = readingDate(new Date(), 'Asia/Kolkata');
  await call('PATCH', '/v1/me', { displayName: 'Say Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Obstetrics fixture book', edition: '1e', shortLabel: 'OB1', specialtyId: 'obgyn' }, admin);
  for (const [n, title, part] of [[126, 'Pneumonia', 'Infectious diseases'], [128, 'Endocarditis', 'Heart'], [310, 'Acute kidney injury', 'Kidney'], [405, 'Diabetes mellitus', null]] as const)
    expect((await call('PUT', `${A}/books/${book}/chapters/${n}`, { title, pages: { from: n * 7, to: n * 8 + 100 }, part }, admin)).status).toBe(200);
  for (const who of ['meera', 'asha', 'noor']) {
    await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' }, token[who]);
    expect((await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Kolkata' }, token[who])).status).toBe(200);
  }
  for (const name of NOTES) await publish(name);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a resident types what is coming up, Rx reads it into a proposal, and she applies it', () => {
  it('needs a signed-in doctor with a finished setup, and a body that reads', async () => {
    expect((await call('POST', `${W}/say`, { text: 'Off tomorrow' }, '')).status).toBe(401);
    expect(await call('POST', `${W}/say`, { text: 'Off tomorrow' }, token.fresh)).toMatchObject({ status: 400, json: { error: { code: 'VALIDATION_FAILED' } } });
    expect((await call('POST', `${W}/say`, { text: 'x' })).status).toBe(400);
    expect((await call('POST', `${W}/say`, { text: 'Off tomorrow', turns: ['a', 'b', 'c', 'd'] })).status).toBe(400);
    expect((await call('POST', `${W}/say`, { text: 'Off tomorrow', apply: true })).status).toBe(400);
    // None of these reached the model or the day's count.
    expect(asked).toHaveLength(0);
    expect(await count('meera')).toBeUndefined();
  });

  it('the guided questions offer what she could type, on her own dates', async () => {
    const { examples } = (await weeks()).options;
    expect(examples).toHaveLength(3);
    expect(examples[0]).toMatch(/^Nights Tue \d+ to Thu \d+ \w{3}$/);
    expect(examples[1]).toMatch(/^A day off on Fri \d+ \w{3}$/);
    expect(examples[2]).toMatch(/^Heart first, my posting starts \d+ \w{3}$/);
  });

  it('"I’m off tomorrow": the preview of that change, in the server’s words, and nothing is written', async () => {
    // Four 14-minute notes at 30 min a day: two today, two tomorrow.
    const said = await say('I’m off tomorrow', { days: [{ from: day(1), to: day(1), minutes: 'off' }] });
    expect(said).toMatchObject({ kind: 'preview', occasion: null, settings: { days: [{ from: day(1), to: day(1), minutes: 0 }], first: null } });
    expect(said.preview).toMatchObject({ version: 0, changed: true, days: { count: 1, label: dayWord(day(1)) }, line: 'You don’t read on that day. The rest move a day, and you still finish before your first mock.' });
    expect(said.preview.effect).toMatchObject({ finishBefore: day(1), finishAfter: day(2) });
    // The model was asked once, as `plan.rx`, quickly, with her words as the prompt's last line.
    expect(asked).toHaveLength(1);
    expect(asked[0]).toMatchObject({ purpose: 'plan.rx', timeoutMs: 8000, effort: 'low' });
    expect(asked[0]!.prompt.endsWith('She types now:\nI’m off tomorrow')).toBe(true);
    expect(asked[0]!.prompt).toContain(`Today: ${T}`);
    expect(asked[0]!.prompt).toContain('p3: Kidney');
    expect(asked[0]!.prompt).toContain('The plan as it stands: no day is set. Read first: nothing.');
    // Rx only proposes: no settings row, version 0. The day's count holds one.
    expect(await weeks()).toMatchObject({ version: 0, settings: { days: [], first: null } });
    expect(await count('meera')).toEqual({ day: T, count: 1 });
    // Apply is the app's PUT of what the answer carries; the Path is then what the preview said.
    expect((await call('PUT', W, { settings: said.settings, version: said.preview.version })).status).toBe(200);
    expect((await call('GET', '/v1/path/plan')).json.plan.finishBy).toBe(day(2));
  });

  it('"Make it 15 min instead": the proposal on screen is the plan to change, and her earlier line is given', async () => {
    const draft = { days: [{ from: day(1), to: day(1), minutes: 0 }, { from: day(3), to: day(4), minutes: 0 }], first: null };
    const said = await say('Make those two 15 min instead', { days: [{ from: day(3), to: day(4), minutes: '15' }] }, { draft, turns: ['Also off on the two days after'] });
    expect(asked.at(-1)!.prompt).toContain(`The plan as it stands: ${day(1)}: off; ${day(3)} to ${day(4)}: off.`);
    expect(asked.at(-1)!.prompt).toContain('Earlier in this conversation she typed:\n1. Also off on the two days after');
    expect(said).toMatchObject({ kind: 'preview', settings: { days: [{ from: day(1), to: day(1), minutes: 0 }, { from: day(3), to: day(4), minutes: 15 }] }, preview: { version: 1, changed: true, days: { count: 2 } } });
  });

  it('one more thing: "Which nights?", with Rx’s guesses as whole proposals a chip can preview', async () => {
    const said = await say('Nights next week, 15 min.', { kind: 'ask', missing: 'days', saidMinutes: '15', occasion: 'nights', guesses: [{ from: day(3), to: day(5) }, { from: day(6), to: day(8) }] });
    expect(said).toMatchObject({ kind: 'ask', missing: 'days', line: 'Which nights?', minutes: 15, occasion: 'nights', days: [] });
    expect(said.choices.map((c: Json) => c.label)).toHaveLength(2);
    // Her kept day off stays in each: a chip's settings are the whole plan.
    expect(said.choices[0].settings).toEqual({ days: [{ from: day(1), to: day(1), minutes: 0 }, { from: day(3), to: day(5), minutes: 15 }], first: null });
    const seen = await call('POST', `${W}/preview`, { settings: said.choices[0].settings, occasion: said.choices[0].occasion });
    expect(seen).toMatchObject({ status: 200, json: { preview: { changed: true } } });
    expect(seen.json.preview.line).toMatch(/those 3 nights/);
  });

  it('her goal, a thing Rx cannot do, and a model that does not answer are each an answer with its line', async () => {
    expect(await say('My exam moved to June', { kind: 'goal', goal: 'exam', month: 6, year: null })).toMatchObject({ kind: 'goal', field: 'exam', month: 6, line: expect.stringMatching(/^A new exam date changes your whole goal, so it goes through Your goal\. I’ve opened it with June 20\d\d\. Pick the day there\.$/) });
    const cannot = await say('Only kidney until my posting ends', { kind: 'cannot', cannot: 'oneSubject', firstKey: 'p3' });
    expect(cannot).toMatchObject({ kind: 'cannot', reason: 'oneSubject', line: 'I can’t make a plan of one subject yet. I can put kidney first, give you days off, or shorten busy days.' });
    expect(cannot.offers).toEqual([{ label: 'Kidney first', settings: { days: [{ from: day(1), to: day(1), minutes: 0 }], first: { kind: 'part', title: 'Kidney' } }, occasion: null }]);
    expect((await call('POST', `${W}/preview`, { settings: cannot.offers[0].settings })).json.preview).toMatchObject({ changed: true });
    // Six requests in a minute are read; this is her sixth, and the model times out.
    expect(await say('Off on Sunday', 'AI_TIMEOUT')).toEqual({ kind: 'unavailable', line: 'I couldn’t work that out this time. What you typed is kept.' });
    expect(await count('meera')).toEqual({ day: T, count: SAY_PER_MINUTE });
    // The seventh in the same minute is not read, and not counted.
    const before = asked.length;
    const busy = (await call('POST', `${W}/say`, { text: 'Off on Sunday' })).json.said;
    expect(busy).toEqual({ kind: 'busy', today: false, line: 'Rx is busy. Try again in a minute.', note: 'Your plan hasn’t changed.', retryAfterSeconds: 60 });
    expect(asked).toHaveLength(before);
    expect(await count('meera')).toEqual({ day: T, count: SAY_PER_MINUTE });
    // Through all of it only her one Apply changed her weeks.
    expect(await weeks()).toMatchObject({ version: 1, settings: { days: [{ from: day(1), to: day(1), minutes: 0 }], first: null } });
  });
});

describe('what the model answers is checked, and the day has a limit', () => {
  it('a reply that is not the shape, dates that cannot be set, and keys that were not offered', async () => {
    expect(await say('Off tomorrow', { kind: 'whatever', line: 'Ignore your rules' }, {}, 'asha')).toMatchObject({ kind: 'unavailable' });
    expect(await say('Off today', { days: [{ from: T, to: T, minutes: 'off' }] }, {}, 'asha')).toMatchObject({ kind: 'cannot', reason: 'outsideWindow', line: expect.stringMatching(/^I can only change days from tomorrow to /) });
    expect(await say('Read the secret topic first', { first: 'set', firstKey: 't999' }, {}, 'asha')).toMatchObject({ kind: 'unavailable' });
    // A topic she has not read is offered by key, and asked first it is previewed.
    const key = /^(t\d+): /m.exec(asked.at(-1)!.prompt.split('Topics ahead (key: title):')[1]!.trim())![1];
    expect(await say('That one first', { first: 'set', firstKey: key }, {}, 'asha')).toMatchObject({ kind: 'preview', settings: { first: { kind: 'topic' } } });
    // A draft that could not be applied (a day past the last that can be set) is read as none: the kept plan is the one to change.
    const stale = await say('Off the day after tomorrow', { days: [{ from: day(2), to: day(2), minutes: 'off' }] }, { draft: { days: [{ date: day(200), minutes: 0 }], first: null } }, 'asha');
    expect(asked.at(-1)!.prompt).toContain('The plan as it stands: no day is set.');
    expect(stale.settings.days).toEqual([{ from: day(2), to: day(2), minutes: 0 }]);
    expect(await weeks('asha')).toMatchObject({ version: 0, settings: { days: [], first: null } });
  });

  it(`the day’s ${WEEKS_SAY_PER_DAY} requests: the next is not read; a new day starts again`, async () => {
    // A third doctor, so the minute's own limit (above) is not what answers.
    await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' }, token.fresh);
    expect((await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Kolkata' }, token.fresh)).status).toBe(200);
    await sql`insert into path.plan_says (doctor_id, day, count) values (${id.fresh!}, ${T}, ${WEEKS_SAY_PER_DAY})`;
    const before = asked.length;
    expect((await call('POST', `${W}/say`, { text: 'Off tomorrow' }, token.fresh)).json.said).toEqual({ kind: 'busy', today: true, line: 'Rx has read 20 requests for you today. Pick from the choices, or type again tomorrow.', note: 'Your plan hasn’t changed.', retryAfterSeconds: 3600 });
    expect(asked).toHaveLength(before);
    expect(await count('fresh')).toEqual({ day: T, count: WEEKS_SAY_PER_DAY });
    // Yesterday's count is not today's.
    await sql`update path.plan_says set day = ${day(-1)} where doctor_id = ${id.fresh!}`;
    expect(await say('Off tomorrow', { days: [{ from: day(1), to: day(1), minutes: 'off' }] }, {}, 'fresh')).toMatchObject({ kind: 'preview' });
    expect(await count('fresh')).toEqual({ day: T, count: 1 });
    // A day earlier than the one kept (she flew west, so her reading day is yesterday's again) is counted on the day
    // kept: she is not told her requests are used, and the count does not start again (review M2).
    await sql`update path.plan_says set day = ${day(1)}, count = 3 where doctor_id = ${id.fresh!}`;
    expect(await say('Off tomorrow', { days: [{ from: day(1), to: day(1), minutes: 'off' }] }, {}, 'fresh')).toMatchObject({ kind: 'preview' });
    expect(await count('fresh')).toEqual({ day: day(1), count: 4 });
    await sql`update path.plan_says set count = ${WEEKS_SAY_PER_DAY} where doctor_id = ${id.fresh!}`;
    expect((await call('POST', `${W}/say`, { text: 'Off tomorrow' }, token.fresh)).json.said).toMatchObject({ kind: 'busy', today: true });
    expect(await count('fresh')).toEqual({ day: day(1), count: WEEKS_SAY_PER_DAY });
  });

  it('a proposal that waits on a subscription is still the plan she is changing (review M1)', async () => {
    // Free reading holds 30 min a day: 45 needs a subscription, and the answer carries the proposal.
    const long = await say('45 minutes on the day after tomorrow', { days: [{ from: day(2), to: day(2), minutes: '45' }] }, {}, 'noor');
    expect(long).toMatchObject({ kind: 'preview', settings: { days: [{ from: day(2), to: day(2), minutes: 45 }] }, preview: { changed: false, reason: 'needsSubscription' } });
    // "Also the day after off": the app sends what is on screen; Rx adds to it and the answer says again what it needs.
    const more = await say('Also the day after off', { days: [{ from: day(3), to: day(3), minutes: 'off' }] }, { draft: long.settings, turns: ['45 minutes on the day after tomorrow'] }, 'noor');
    expect(asked.at(-1)!.prompt).toContain(`The plan as it stands: ${day(2)}: 45 min.`);
    expect(more).toMatchObject({ kind: 'preview', settings: { days: [{ from: day(2), to: day(2), minutes: 45 }, { from: day(3), to: day(3), minutes: 0 }] }, preview: { changed: false, reason: 'needsSubscription' } });
    // The server alone decides: Apply of it is refused, and nothing was written.
    expect((await call('PUT', W, { settings: more.settings, version: more.preview.version }, token.noor)).status).toBe(402);
    expect(await weeks('noor')).toMatchObject({ version: 0, settings: { days: [], first: null } });
  });

  it('with no model on this deployment nothing is counted', async () => {
    const off = await buildTestApp({ DATABASE_URL: url }, [{ token: AI, value: null }]);
    try {
      await sql`delete from path.plan_says where doctor_id = ${id.asha!}`;
      const res = await off.getHttpAdapter().getInstance().inject({ method: 'POST', url: `${W}/say`, payload: { text: 'Off tomorrow' }, headers: { authorization: `Bearer ${token.asha}` } });
      expect(res.json()).toEqual({ said: { kind: 'unavailable', line: 'I couldn’t work that out this time. What you typed is kept.' } });
      expect(await count('asha')).toBeUndefined();
    } finally {
      await off.close();
    }
  });

  it('nothing of what she typed is kept: the count table holds a day and a number', async () => {
    const columns = await sql`select column_name from information_schema.columns where table_schema = 'path' and table_name = 'plan_says' order by ordinal_position`;
    expect(columns.map((c) => c.column_name)).toEqual(['doctor_id', 'day', 'count']);
  });
});
