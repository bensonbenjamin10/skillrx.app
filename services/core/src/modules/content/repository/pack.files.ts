import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TopicDocument } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import type { ContentPack, PackEntry } from './pack';

/** The repository's `content/` folder; the build copies the whole repository, so it sits beside `services/`. */
export const PACK_ROOT = fileURLToPath(new URL('../../../../../../content', import.meta.url));

/** `content/updates` holds daily updates (ADR-0038), which are not notes: they are imported one by one, by their own tool. */
const NOT_A_SUBJECT = 'updates';

type Index = { entries: PackEntry[]; unreadable: string[]; files: Map<string, string> };

/**
 * Reads the pack from disk. The files cannot change while a build runs, so their list and hashes are worked out once,
 * at the first ask, one file at a time so other requests go on between them. Documents are not kept.
 */
export class FileContentPack implements ContentPack {
  private index: Promise<Index> | null = null;

  /** `hash`: the content hash of a document, the one drafts are stored and signed off by. */
  constructor(
    private readonly hash: (doc: TopicDocument) => string,
    private readonly root: string = PACK_ROOT,
  ) {}

  async list() {
    const { entries, unreadable } = await this.loaded();
    return { entries, unreadable };
  }

  async read(slug: string) {
    const { entries, files } = await this.loaded();
    const entry = entries.find((e) => e.slug === slug);
    if (!entry) return null;
    return { entry, document: TopicDocument.parse(JSON.parse(await readFile(files.get(slug)!, 'utf8'))) };
  }

  private loaded(): Promise<Index> {
    this.index ??= this.build().catch((e: unknown) => {
      this.index = null; // a failed read is tried again at the next ask
      throw e;
    });
    return this.index;
  }

  private async build(): Promise<Index> {
    const out: Index = { entries: [], unreadable: [], files: new Map() };
    for (const file of await this.topicFiles()) {
      const doc = await this.parse(join(this.root, file));
      if (!doc || out.files.has(doc.topic.slug)) {
        log.error('CONTENT_PACK_FILE_UNREADABLE', `content/${file}`);
        out.unreadable.push(file);
        continue;
      }
      const { slug, title, book, chapter, order } = doc.topic;
      out.files.set(slug, join(this.root, file));
      out.entries.push({ slug, title, book, chapter, order, contentHash: this.hash(doc) });
    }
    out.entries.sort((a, b) => a.book.localeCompare(b.book) || a.chapter - b.chapter || a.order - b.order || a.slug.localeCompare(b.slug));
    return out;
  }

  /** Every topic file, as `<subject>/<slug>.json`: the same files `pnpm content:validate` checks. */
  private async topicFiles(): Promise<string[]> {
    let subjects: string[];
    try {
      subjects = (await readdir(this.root, { withFileTypes: true })).filter((e) => e.isDirectory() && e.name !== NOT_A_SUBJECT).map((e) => e.name).sort();
    } catch (e) {
      log.error('CONTENT_PACK_MISSING', 'content/ is not in this build', { error: e instanceof Error ? e.name : 'unknown' });
      throw new AppError('DEPENDENCY_UNAVAILABLE', 'This server was built without the content folder, so there is nothing to load from.');
    }
    const files = await Promise.all(
      subjects.map(async (s) => (await readdir(join(this.root, s))).filter((f) => f.endsWith('.json') && f !== 'book.json' && !f.endsWith('.contents.json')).sort().map((f) => `${s}/${f}`)),
    );
    return files.flat();
  }

  private async parse(path: string): Promise<TopicDocument | null> {
    try {
      const r = TopicDocument.safeParse(JSON.parse(await readFile(path, 'utf8')));
      return r.success ? r.data : null;
    } catch {
      return null;
    }
  }
}
