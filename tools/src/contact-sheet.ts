/**
 * Builds a topic's contact sheet (contact-sheet-render.ts) from the topic JSON and a folder of the picture files the
 * sourcing step uploaded (JPEG, PNG or WebP, any names): each file is matched to its block by the sha256 of its bytes.
 * Paths are relative to the repo root (pnpm runs root scripts there).
 *
 *   pnpm content:sheet content/medicine/infective-endocarditis.json --images ./pictures [--out sheet.html]
 *
 * Exits 1 when anything must be fixed (a missing, unreadable or wrongly sized file, an open slot), so a pipeline can
 * stop on it; 2 when it cannot run (bad arguments, a missing file or folder, bad JSON). Without --out the sheet goes to
 * the system temp folder: it embeds the pictures, so it never lands in the repo.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, extname, join, resolve } from 'node:path';
import { renderContactSheet, type SheetFile } from './contact-sheet-render.ts';

const MIME: Record<string, string> = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };

/** pnpm runs this from tools/; INIT_CWD is where pnpm was started (the repo root for the root script). */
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
function stop(msg: string): never {
  process.stderr.write(`content:sheet: ${msg}\n`);
  process.exit(2);
}

const topicPath = from(topicArg);
const imagesDir = arg('--images');
const files = new Map<string, SheetFile>();
let doc: unknown;
try {
  if (imagesDir) {
    for (const f of readdirSync(imagesDir)) {
      const mime = MIME[extname(f).toLowerCase()];
      if (!mime) continue;
      const bytes = readFileSync(join(imagesDir, f));
      files.set(createHash('sha256').update(bytes).digest('hex'), { mime, bytes });
    }
  }
  doc = JSON.parse(readFileSync(topicPath, 'utf8'));
} catch (e) {
  stop(e instanceof Error ? e.message : String(e));
}
const out = arg('--out') ?? join(tmpdir(), `${basename(topicPath, '.json')}.sheet.html`);
const sheet = renderContactSheet(doc, files);
try {
  writeFileSync(out, sheet.html);
} catch (e) {
  stop(e instanceof Error ? e.message : String(e));
}
process.stdout.write(`${out}: ${sheet.blocks} media blocks, ${sheet.stops} must be fixed, ${sheet.looks} to look at\n`);
process.exit(sheet.stops > 0 ? 1 : 0);
