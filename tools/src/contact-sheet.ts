/**
 * Builds a topic's contact sheet (contact-sheet-render.ts) from the topic JSON and a folder of picture files named
 * by their sha256 (`<sha256>.webp`, `.png`, `.jpg` or `.gif`), the copies the sourcing step made before upload.
 *
 *   pnpm content:sheet content/medicine/infective-endocarditis.json --images ./pictures [--out sheet.html]
 *
 * Exits 1 when anything must be fixed (a missing or wrongly sized file, an open slot), so a pipeline can stop on it.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import { renderContactSheet, type SheetFile } from './contact-sheet-render.ts';

const MIME: Record<string, string> = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif' };

/** pnpm runs this from tools/; paths are the caller's, from where they typed the command. */
const from = (p: string) => resolve(process.env.INIT_CWD ?? process.cwd(), p);
function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  const v = i > 0 ? process.argv[i + 1] : undefined;
  return v === undefined ? undefined : from(v);
}

const topicArg = process.argv[2];
if (!topicArg || topicArg.startsWith('--')) {
  process.stderr.write('usage: content:sheet <topic.json> [--images <dir>] [--out <file.html>]\n');
  process.exit(2);
}
const topicPath = from(topicArg);
const imagesDir = arg('--images');
const files = new Map<string, SheetFile>();
if (imagesDir) {
  for (const f of readdirSync(imagesDir)) {
    const mime = MIME[extname(f).toLowerCase()];
    const sha = basename(f, extname(f)).toLowerCase();
    if (mime && /^[0-9a-f]{64}$/.test(sha)) files.set(sha, { mime, bytes: readFileSync(join(imagesDir, f)) });
  }
}
const doc: unknown = JSON.parse(readFileSync(topicPath, 'utf8'));
const out = arg('--out') ?? from(`${basename(topicPath, '.json')}.sheet.html`);
const sheet = renderContactSheet(doc, files);
writeFileSync(out, sheet.html);
process.stdout.write(`${out}: ${sheet.blocks} media blocks, ${sheet.stops} must be fixed, ${sheet.looks} to look at\n`);
process.exit(sheet.stops > 0 ? 1 : 0);
