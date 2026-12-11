/**
 * Validates the content pack without a database: every topic JSON against the import contract
 * (TopicDocumentShape + documentIssues, i.e. TopicDocument with the default asset hosts), and book.json against
 * the admin book/chapter bodies. Also checks each topic's chapter exists in book.json and its source pages lie
 * within that chapter's pages (rule 9, which the server checks at import against the stored chapter), and that every
 * warm-up question comes back in the note after its teaching block (rule L9, `warmupReturnIssues`).
 *
 *   pnpm content:validate
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TopicDocument, UpsertBookBody, UpsertChapterBody } from '@skillrx/contracts';
import { warmupReturnIssues } from './content-rules';

const here = dirname(fileURLToPath(import.meta.url));
let failed = 0;
const fail = (file: string, msg: string) => {
  failed++;
  process.stderr.write(`✗ ${file}: ${msg}` + "\n");
};

function checkSubject(dir: string, subject: string): number {
  type BookFile = { slug: string; book: unknown; chapters: { number: number; title: string; pages: { from: number; to?: number } }[] };
  const bookFile = JSON.parse(readFileSync(join(dir, 'book.json'), 'utf8')) as BookFile;
  const book = UpsertBookBody.safeParse(bookFile.book);
  if (!book.success) fail(`${subject}/book.json`, JSON.stringify(book.error.issues));
  for (const c of bookFile.chapters) {
    const r = UpsertChapterBody.safeParse({ title: c.title, pages: c.pages });
    if (!r.success) fail(`${subject}/book.json`, `chapter ${c.number}: ${JSON.stringify(r.error.issues)}`);
  }

  const files = readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'book.json').sort();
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
    for (const issue of warmupReturnIssues(d)) fail(`${subject}/${f}`, issue);
    const words = JSON.stringify(d.blocks).split(/\s+/).length;
    process.stdout.write(
      `✓ ${f}: ${d.blocks.length} blocks, ${d.questions.length} questions, ${d.cards.length} cards, ` +
        `segments ${d.topic.segments.map((s) => `${s.segment} ${s.minutes} min`).join(' / ')}, ~${words} words in blocks\n`,
    );
  }
  return files.length;
}

// Every JSON under content/ is exempt from the size budget (ADR-0003), so every one must be validated here:
// content/<subject>/book.json plus its topics, and nothing anywhere else.
const root = join(here, '../../content');
let topics = 0;
for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (entry.isDirectory()) {
    const sub = join(root, entry.name);
    for (const e of readdirSync(sub, { withFileTypes: true }))
      if (e.isDirectory()) fail(`${entry.name}/${e.name}`, 'nested folders are not validated; keep topics directly in the subject folder');
    topics += checkSubject(sub, entry.name);
  } else if (entry.name.endsWith('.json')) fail(entry.name, 'JSON must live in a subject folder with its book.json');
}
if (failed) {
  process.stderr.write(`\n${failed} problem(s).` + "\n");
  process.exit(1);
}
process.stdout.write(`\nAll ${topics} topics and book.json valid.` + "\n");
