import { type AdminDraft, type AdminTopicSummary, type Me, mediaNotLiveYet } from '@skillrx/contracts';
import { z } from 'zod';
import { type ApiCaller, callJson, seg } from '../mcp-api';
import { type AdminTool, type PreparedChange, ToolRefusal, writeTool } from '../mcp-tool-types';
import { getDraft, heldMedia, listTopics, shortHash, Slug } from './shared';

const A = '/v1/admin/content';
/** One card publishes at most this many notes: the steps run inside one confirm call, so it must finish in time. */
export const MAX_BATCH = 50;
const READS_AT_ONCE = 8;

/** A draft waiting for sign-off, read in full, with what the media library holds for it. */
export interface Candidate {
  topic: AdminTopicSummary;
  draft: AdminDraft;
  /** Pinned pictures or videos the library does not hold live yet (the rule publish runs). */
  mediaMissing: string[];
}

export interface Batch {
  picked: Candidate[];
  leftOut: Array<{ slug: string; title: string; why: string }>;
}

/**
 * Decides which drafts one bulk card signs off, in book order, up to `limit`. A draft is left out, with the reason,
 * when its sign-off would be refused or would need its own decision: it drops blocks the live version had (learners'
 * marks), it gives up concepts live notes link, its media is not live yet, a live note already teaches one of its
 * concepts, or an earlier draft in this batch declares the same concept (a concept has one home note).
 */
export function planBatch(candidates: Candidate[], limit: number): Batch {
  const picked: Candidate[] = [];
  const leftOut: Batch['leftOut'] = [];
  const homes = new Map<string, string>();
  for (const c of candidates) {
    if (picked.length >= limit) break;
    const { slug, title } = c.topic;
    const out = (why: string) => leftOut.push({ slug, title, why });
    const concepts = c.draft.concepts;
    if (c.draft.changes.removed.length) {
      out(`drops ${c.draft.changes.removed.length} block(s) the live version had: sign it off alone with publish_topic`);
      continue;
    }
    const linked = (concepts?.noLongerDeclared ?? []).filter((g) => g.linkedBy > 0);
    if (linked.length) {
      out(`gives up concepts live notes link (${linked.map((g) => g.slug).join(', ')}): sign it off alone with publish_topic`);
      continue;
    }
    if (c.mediaMissing.length) {
      out(`media not live yet: ${c.mediaMissing.join('; ')}`);
      continue;
    }
    if (concepts?.taken.length) {
      out(`a live note already teaches ${concepts.taken.map((t) => `"${t.slug}" (${t.title})`).join(', ')}`);
      continue;
    }
    const clash = (concepts?.declared ?? []).find((s) => homes.has(s));
    if (clash) {
      out(`declares "${clash}", which ${homes.get(clash)} in this batch also declares`);
      continue;
    }
    for (const s of concepts?.declared ?? []) homes.set(s, title);
    picked.push(c);
  }
  return { picked, leftOut };
}

/** Names the slugs asked for that have no draft waiting (or do not exist), so none vanishes without a word. */
export function unmatched(topics: AdminTopicSummary[], slugs: string[] = []): string[] {
  const waitingSlugs = new Set(topics.filter((t) => t.draft !== null).map((t) => t.slug));
  return slugs.filter((s) => !waitingSlugs.has(s));
}

/** At most `max` lines, then one saying how many more: a card and a message stay readable. */
export function capList(lines: string[], max = 10): string[] {
  return lines.length <= max ? lines : [...lines.slice(0, max), `…and ${lines.length - max} more.`];
}

/** Topics with a draft, in book order, narrowed to one book or to the slugs named, without the slugs set aside. */
export function waiting(topics: AdminTopicSummary[], book?: string, slugs?: string[], except: string[] = []): AdminTopicSummary[] {
  const named = slugs?.length ? new Set(slugs) : null;
  const skip = new Set(except);
  return topics
    .filter((t) => t.draft !== null && !skip.has(t.slug) && (!book || t.book === book) && (!named || named.has(t.slug)))
    .sort((a, b) => a.book.localeCompare(b.book) || a.chapter - b.chapter || a.order - b.order || a.slug.localeCompare(b.slug));
}

async function readCandidate(api: ApiCaller, topic: AdminTopicSummary): Promise<Candidate> {
  const draft = await getDraft(api, topic.slug);
  const held = await heldMedia(api, draft.draft.document.blocks);
  return { topic, draft, mediaMissing: mediaNotLiveYet(draft.draft.document.blocks, held).map((m) => m.message) };
}

/** Reads drafts in book order, a few at a time, until the batch is full or none are left. */
async function collect(api: ApiCaller, queue: AdminTopicSummary[], limit: number): Promise<{ batch: Batch; read: number }> {
  const read: Candidate[] = [];
  let batch: Batch = { picked: [], leftOut: [] };
  for (let i = 0; i < queue.length && batch.picked.length < limit; i += READS_AT_ONCE) {
    read.push(...(await Promise.all(queue.slice(i, i + READS_AT_ONCE).map((t) => readCandidate(api, t)))));
    batch = planBatch(read, limit);
  }
  return { batch, read: read.length };
}

const publishMany = writeTool({
  name: 'publish_topics',
  title: 'Sign off and publish many topics',
  description:
    `The reviewing doctor’s sign-off for many drafts at once, when the admin asks to publish what is waiting in bulk: one card publishes up to ${MAX_BATCH} drafts in book order, each by the content hash it has now, with the connected admin on every trust line. Narrow it with book or slugs; set aside a draft the route refused with except. Drafts that need their own decision (dropped blocks, concepts given up, media not live, a concept another note teaches) are left out and named. Run it again for the next batch. This only PREVIEWS the change in a card; nothing changes until the admin confirms.`,
  capability: 'content.write',
  tier: 'live',
  input: z.object({
    note: z.string().trim().min(1).max(2000),
    book: Slug.optional(),
    slugs: z.array(Slug).min(1).max(300).optional(),
    except: z.array(Slug).max(300).optional(),
    limit: z.number().int().min(1).max(MAX_BATCH).optional(),
  }),
  async prepare({ api }, input): Promise<PreparedChange> {
    const limit = input.limit ?? MAX_BATCH;
    const [topics, me] = await Promise.all([listTopics(api), callJson<Me>(api, { method: 'GET', path: '/v1/me' })]);
    if (!me.publicName) throw new ToolRefusal('MCP_NO_REVIEWER_NAME', 'The trust line names you, and your account has no name yet. Set your name in the SkillRx app first.');
    const queue = waiting(topics, input.book, input.slugs, input.except);
    const missing = unmatched(topics, input.slugs);
    if (!queue.length) throw new ToolRefusal('MCP_NOTHING_WAITING', 'No draft is waiting for sign-off there.');
    const { batch, read } = await collect(api, queue, limit);
    if (!batch.picked.length)
      throw new ToolRefusal('MCP_NOTHING_TO_PUBLISH', `None of the ${read} draft(s) read can be signed off in bulk: ${capList(batch.leftOut.map((l) => `${l.slug} (${l.why})`)).join('; ')}`);
    const after = queue.length - batch.picked.length - batch.leftOut.length;
    return {
      headline: `Sign off and publish ${batch.picked.length} topic${batch.picked.length === 1 ? '' : 's'}`,
      facts: [
        { label: 'Trust line will read', value: `Reviewed by ${me.publicName}` },
        { label: 'Review note', value: input.note },
        { label: 'Waiting', value: `${queue.length} draft(s); this card publishes ${batch.picked.length}, ${batch.leftOut.length} left out, ${after} for the next card` },
        ...batch.picked.map((c, i) => ({ label: `${i + 1}. ${c.topic.book} ch ${c.topic.chapter}`, value: `${c.topic.title} · v${c.draft.draft.version} · ${shortHash(c.draft.draft.contentHash)}` })),
      ],
      impact: `Learners will see these: each becomes the live note for every doctor, at once.`,
      warnings: [
        ...capList(batch.leftOut.map((l) => `Left out ${l.slug}: ${l.why}.`)),
        ...(missing.length ? [`No draft waiting for ${capList(missing, 5).join(', ')}.`] : []),
        'If a step is refused, the batch stops there: ask again with that slug in except.',
      ],
      undo: 'Withdraw a topic (learners then see nothing), or sign off a corrected version.',
      steps: batch.picked.map((c) => ({
        method: 'POST' as const,
        path: `${A}/topics/${seg(c.topic.slug)}/publish`,
        body: { contentHash: c.draft.draft.contentHash, note: input.note },
        label: `Publish ${c.topic.slug} v${c.draft.draft.version}`,
      })),
    };
  },
});

export const PUBLISH_MANY_TOOLS: AdminTool[] = [publishMany];
