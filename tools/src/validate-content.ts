/**
 * Validates the content pack without a database: every topic JSON against the import contract
 * (TopicDocumentShape + documentIssues: schema version 2, with the media, part-id, link, licence and budget rules of
 * ADR-0008), and book.json against
 * the admin book/chapter bodies. Also checks each topic's chapter exists in book.json and its source pages lie
 * within that chapter's pages (rule 9, which the server checks at import against the stored chapter). Rule L9 (every
 * warm-up question is asked again after the last block it teaches) is part of documentIssues, so the server's import
 * and this validator run the same definition (`@skillrx/contracts` warmup.ts).
 *
 * Open media slots (a draft's plan for a picture, video or lesson not ready yet) are counted per topic and listed, but
 * do not fail: a draft may hold them, and publish refuses them (ADR-0008 §11).
 *
 * content/tuning.json is the authoring tuning (ADR-0012 §1a): how many lessons, steps, minutes, questions and cards a
 * topic should carry. A topic outside it is listed as advice and never fails: the numbers are tuned as content is made.
 *
 * Each topic has a media plan beside it, `<slug>.media.md` (docs/agents/content-media.md §1): one line per level-1
 * section naming its heading id and what media it has, or "none" and why. A missing plan, or a section it does not
 * name, is listed as advice for the reviewer, never a failure.
 *
 * `<book>.contents.json` is the book's numbered contents (R1-61, R1-93): every part, section and chapter as printed.
 * It is checked against its schema and its rules (`BookContentsFile`, `contentsIssues`), its hash must be the one
 * recorded beside it in `<book>.contents.sha256` (what an admin confirms when importing it, so the file and the hash
 * change together in a reviewed commit), and book.json's chapters must say what it says: the printed title, the
 * printed part name and the pages.
 *
 *   pnpm content:validate
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AuthoringTuning, BookContentsFile, canonicalContents, contentsChapters, contentsIssues, MEDIA_BLOCK_TYPES, mediaSlots, pagesNamed, REVIEWED_CONTENTS, TopicDocument, tuningAdvice, UpsertBookBody, UpsertChapterBody, UpdateCorrection, UpdateDocument } from '@skillrx/contracts';

const here = dirname(fileURLToPath(import.meta.url));
let failed = 0;
let openSlots = 0;
let advice = 0;
const fail = (file: string, msg: string) => {
  failed++;
  process.stderr.write(`✗ ${file}: ${msg}` + "\n");
};

type BookFile = { slug: string; book: unknown; chapters: { number: number; title: string; part?: string; pages: { from: number; to?: number } }[] };

/** False: the book's pages are placeholders, not read from the print. */
const pagesVerified = (b: BookFile): boolean => (b.book as { pagesVerified?: boolean }).pagesVerified ?? true;

/** The book's contents file, if it has one, and book.json's chapters against it. */
function checkContents(dir: string, subject: string, bookFile: BookFile): void {
  const name = `${bookFile.slug}.contents.json`;
  const hashName = `${bookFile.slug}.contents.sha256`;
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.contents.json') && f !== name)) fail(`${subject}/${f}`, `is not the contents of this folder's book (${name})`);
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.sha256') && f !== hashName)) fail(`${subject}/${f}`, `is not the hash of this folder's contents file (${hashName})`);
  if (!existsSync(join(dir, name))) {
    if (existsSync(join(dir, hashName))) fail(`${subject}/${hashName}`, `there is no ${name} for it to be the hash of`);
    return;
  }
  const at = `${subject}/${name}`;
  const r = BookContentsFile.safeParse(JSON.parse(readFileSync(join(dir, name), 'utf8')));
  if (!r.success) {
    for (const i of r.error.issues.slice(0, 50)) fail(at, `${i.path.join('.')}: ${i.message}`);
    return;
  }
  const file = r.data;
  if (file.slug !== bookFile.slug) fail(at, `slug "${file.slug}" is not "${bookFile.slug}"`);
  if ((file.pagesVerified ?? true) !== pagesVerified(bookFile)) fail(at, `"pagesVerified" is not what ${subject}/book.json says`);
  const issues = contentsIssues(file);
  for (const i of issues.slice(0, 50)) fail(at, `${i.path}: ${i.message}`);
  if (issues.length) return;

  const hash = createHash('sha256').update(canonicalContents(file)).digest('hex');
  const hashFile = join(dir, hashName);
  const recorded = existsSync(hashFile) ? readFileSync(hashFile, 'utf8').trim() : null;
  if (recorded !== hash) fail(at, `its hash is ${hash}; ${hashName} ${recorded === null ? 'is missing' : `says ${recorded}`}. Record the new hash in the same commit as the change.`);
  // The server imports only the file the build records (R1-94): the two records of the hash never part.
  if (REVIEWED_CONTENTS[file.slug] !== hash)
    fail(at, `its hash is ${hash}; REVIEWED_CONTENTS in packages/contracts/src/book-contents-reviewed.ts ${REVIEWED_CONTENTS[file.slug] ? `says ${REVIEWED_CONTENTS[file.slug]}` : 'has no entry for it'}. Record it there in the same commit.`);

  const rows = new Map(contentsChapters(file).map((c) => [c.number, c] as const));
  const partTitle = new Map(file.parts.map((p) => [p.number, p.title] as const));
  for (const c of bookFile.chapters) {
    const row = rows.get(c.number);
    if (!row) {
      fail(`${subject}/book.json`, `chapter ${c.number} is not in ${name}`);
      continue;
    }
    const printed = { title: row.title, part: partTitle.get(row.part), from: row.pageFrom, to: row.pageTo ?? undefined };
    const said = { title: c.title, part: c.part, from: c.pages.from, to: c.pages.to };
    if (JSON.stringify(said) !== JSON.stringify(printed)) fail(`${subject}/book.json`, `chapter ${c.number} says ${JSON.stringify(said)}; the contents say ${JSON.stringify(printed)}`);
  }
  process.stdout.write(`✓ ${name}: ${file.parts.length} parts, ${file.parts.reduce((n, p) => n + (p.sections?.length ?? 0), 0)} sections, ${rows.size} chapters, hash ${hash}\n`);
}

function checkSubject(dir: string, subject: string, tuning: AuthoringTuning | undefined): number {
  const bookFile = JSON.parse(readFileSync(join(dir, 'book.json'), 'utf8')) as BookFile;
  const book = UpsertBookBody.safeParse(bookFile.book);
  if (!book.success) fail(`${subject}/book.json`, JSON.stringify(book.error.issues));
  for (const c of bookFile.chapters) {
    const r = UpsertChapterBody.safeParse({ title: c.title, pages: c.pages, ...(c.part !== undefined ? { part: c.part } : {}) });
    if (!r.success) fail(`${subject}/book.json`, `chapter ${c.number}: ${JSON.stringify(r.error.issues)}`);
  }

  checkContents(dir, subject, bookFile);
  const files = readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'book.json' && !f.endsWith('.contents.json')).sort();
  for (const f of files) {
    const raw: unknown = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    const r = TopicDocument.safeParse(raw);
    if (!r.success) {
      for (const i of r.error.issues.slice(0, 50)) fail(`${subject}/${f}`, `${i.path.join('.')}: ${i.message}`);
      continue;
    }
    const d = r.data;
    if (`${d.topic.slug}.json` !== f) fail(`${subject}/${f}`, `topic.slug "${d.topic.slug}" does not match the file name`);
    if (d.topic.book !== bookFile.slug) fail(`${subject}/${f}`, `topic.book "${d.topic.book}" is not "${bookFile.slug}"`);
    const ch = bookFile.chapters.find((c) => c.number === d.topic.chapter);
    if (!ch) fail(`${subject}/${f}`, `chapter ${d.topic.chapter} is not in book.json`);
    else {
      const to = ch.pages.to ?? ch.pages.from;
      const p = d.source.pages;
      if (p.from < ch.pages.from || (p.to ?? p.from) > to) fail(`${subject}/${f}`, `source.pages ${p.from}-${p.to ?? p.from} outside chapter pages ${ch.pages.from}-${to}`);
    }
    if (!pagesVerified(bookFile)) for (const at of pagesNamed(d)) fail(`${subject}/${f}`, `${at} names a page, and the book's pages are not verified`);
    const words = JSON.stringify(d.blocks).split(/\s+/).length;
    const media = d.blocks.filter((b) => (MEDIA_BLOCK_TYPES as readonly string[]).includes(b.type)).length;
    const slots = mediaSlots(d);
    process.stdout.write(
      `✓ ${f}: ${d.blocks.length} blocks, ${d.questions.length} questions, ${d.cards.length} cards, ${media} media, ` +
        `segments ${d.topic.segments.map((s) => `${s.segment} ${s.minutes} min`).join(' / ')}, ~${words} words in blocks\n`,
    );
    for (const a of tuning ? tuningAdvice(d, tuning) : []) {
      advice++;
      process.stdout.write(`  tuning: ${a}\n`);
    }
    const planFile = join(dir, `${d.topic.slug}.media.md`);
    const sections = d.blocks.filter((b) => b.type === 'heading' && b.level === 1).map((b) => b.id);
    if (!existsSync(planFile)) {
      advice++;
      process.stdout.write(`  media plan: no ${d.topic.slug}.media.md beside the topic (content-media.md §1)\n`);
    } else {
      const plan = readFileSync(planFile, 'utf8');
      const unplanned = sections.filter((id) => !plan.includes(`\`${id}\``));
      if (unplanned.length) {
        advice++;
        process.stdout.write(`  media plan: ${d.topic.slug}.media.md does not name section(s) ${unplanned.join(', ')}\n`);
      }
    }
    if (slots.length) {
      openSlots += slots.length;
      process.stdout.write(`  ${slots.length} open media slot(s), refused at sign-off: ${slots.join(', ')}\n`);
    }
  }
  return files.length;
}

/** Daily updates (ADR-0038): `<slug>.json`, each a whole update, or `<slug>.correction.json`, what changes in a live one. They are not topics and have no book. */
const UPDATES = 'updates';
function checkUpdates(dir: string): void {
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
    const json: unknown = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    if (f.endsWith('.correction.json')) {
      const c = UpdateCorrection.safeParse(json);
      if (!c.success) for (const i of c.error.issues.slice(0, 50)) fail(`${UPDATES}/${f}`, `${i.path.join('.')}: ${i.message}`);
      else if (`${c.data.slug}.correction.json` !== f) fail(`${UPDATES}/${f}`, `its slug is ${c.data.slug}; the file is named after it`);
      else process.stdout.write(`✓ ${UPDATES}/${f}\n`);
      continue;
    }
    const r = UpdateDocument.safeParse(json);
    if (!r.success) for (const i of r.error.issues.slice(0, 50)) fail(`${UPDATES}/${f}`, `${i.path.join('.')}: ${i.message}`);
    else if (`${r.data.slug}.json` !== f) fail(`${UPDATES}/${f}`, `its slug is ${r.data.slug}; the file is named after it`);
    else process.stdout.write(`✓ ${UPDATES}/${f}: ${r.data.claims.length} claims\n`);
  }
}

// Every JSON under content/ is exempt from the size budget (ADR-0003), so every one must be validated here:
// content/<subject>/book.json plus its topics, content/updates/<slug>.json, and nothing anywhere else.
const root = join(here, '../../content');
function readTuning(): AuthoringTuning | undefined {
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(join(root, 'tuning.json'), 'utf8'));
  } catch (e) {
    const missing = (e as NodeJS.ErrnoException).code === 'ENOENT';
    fail('tuning.json', missing ? 'missing; the authoring tuning lives in content/tuning.json (ADR-0012 §1a)' : `is not valid JSON: ${(e as Error).message}`);
    return undefined;
  }
  const r = AuthoringTuning.safeParse(raw);
  if (!r.success) for (const i of r.error.issues) fail('tuning.json', `${i.path.join('.') || '(root)'}: ${i.message}`);
  return r.success ? r.data : undefined;
}
const tuning = readTuning();
let topics = 0;
for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (entry.isDirectory()) {
    const sub = join(root, entry.name);
    for (const e of readdirSync(sub, { withFileTypes: true }))
      if (e.isDirectory()) fail(`${entry.name}/${e.name}`, 'nested folders are not validated; keep topics directly in the subject folder');
    if (entry.name === UPDATES) checkUpdates(sub);
    else topics += checkSubject(sub, entry.name, tuning);
  } else if (entry.name.endsWith('.json') && entry.name !== 'tuning.json') fail(entry.name, 'JSON must live in a subject folder with its book.json');
}
if (failed) {
  process.stderr.write(`\n${failed} problem(s).` + "\n");
  process.exit(1);
}
process.stdout.write(`\nAll ${topics} topics and book.json valid${openSlots ? `; ${openSlots} open media slot(s) to fill before sign-off` : ''}${advice ? `; ${advice} tuning note(s) to weigh` : ''}.` + "\n");
