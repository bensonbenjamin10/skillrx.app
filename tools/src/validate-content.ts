/**
 * Validates the content pack without a database: every topic JSON against the import contract
 * (TopicDocumentShape + documentIssues, i.e. TopicDocument with the default asset hosts), and book.json against
 * the admin book/chapter bodies. Also checks each topic's chapter exists in book.json and its source pages lie
 * within that chapter's pages (rule 9, which the server checks at import against the stored chapter).
 *
 *   pnpm content:validate
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TopicDocument, UpsertBookBody, UpsertChapterBody } from '@skillrx/contracts';

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, '../../content/medicine');
let failed = 0;
const fail = (file: string, msg: string) => {
  failed++;
  process.stderr.write(`✗ ${file}: ${msg}` + "\n");
};

type BookFile = { slug: string; book: unknown; chapters: { number: number; title: string; pages: { from: number; to?: number } }[] };
const bookFile = JSON.parse(readFileSync(join(dir, 'book.json'), 'utf8')) as BookFile;
const book = UpsertBookBody.safeParse(bookFile.book);
if (!book.success) fail('book.json', JSON.stringify(book.error.issues));
for (const c of bookFile.chapters) {
  const r = UpsertChapterBody.safeParse({ title: c.title, pages: c.pages });
  if (!r.success) fail('book.json', `chapter ${c.number}: ${JSON.stringify(r.error.issues)}`);
}

const files = readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'book.json').sort();
for (const f of files) {
  const raw: unknown = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const r = TopicDocument.safeParse(raw);
  if (!r.success) {
    for (const i of r.error.issues.slice(0, 50)) fail(f, `${i.path.join('.')}: ${i.message}`);
    continue;
  }
  const d = r.data;
  if (`${d.topic.slug}.json` !== f) fail(f, `topic.slug "${d.topic.slug}" does not match the file name`);
  if (d.topic.book !== bookFile.slug) fail(f, `topic.book "${d.topic.book}" is not "${bookFile.slug}"`);
  const ch = bookFile.chapters.find((c) => c.number === d.topic.chapter);
  if (!ch) fail(f, `chapter ${d.topic.chapter} is not in book.json`);
  else {
    const to = ch.pages.to ?? ch.pages.from;
    const p = d.source.pages;
    if (p.from < ch.pages.from || (p.to ?? p.from) > to) fail(f, `source.pages ${p.from}-${p.to ?? p.from} outside chapter pages ${ch.pages.from}-${to}`);
  }
  const words = JSON.stringify(d.blocks).split(/\s+/).length;
  process.stdout.write(
    `✓ ${f}: ${d.blocks.length} blocks, ${d.questions.length} questions, ${d.cards.length} cards, ` +
      `segments ${d.topic.segments.map((s) => `${s.segment} ${s.minutes} min`).join(' / ')}, ~${words} words in blocks\n`,
  );
}
if (failed) {
  process.stderr.write(`\n${failed} problem(s).` + "\n");
  process.exit(1);
}
process.stdout.write(`\nAll ${files.length} topics and book.json valid.` + "\n");
