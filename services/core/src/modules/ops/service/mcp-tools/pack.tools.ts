import type { PackList, PackState, PackTopic, PackTopicDetail } from '@skillrx/contracts';
import { z } from 'zod';
import { type ApiCaller, callJson, seg } from '../mcp-api';
import { type AdminTool, type PreparedChange, ToolRefusal, writeTool } from '../mcp-tool-types';
import { capList } from './publish-many.tools';
import { shortHash, Slug } from './shared';

const A = '/v1/admin/content/pack';
/** One card loads at most this many notes: the steps run inside one confirm call, so it must finish in time. */
export const MAX_LOAD = 50;
const READS_AT_ONCE = 8;

/** Why a note named by its slug is not loaded, for the states a bulk load passes over. */
const PASSED: Record<Exclude<PackState, 'new' | 'changed'>, string> = {
  live: 'already live as it is',
  waiting: 'already waiting as a draft',
  draft_open: 'another draft is open: sign it off or discard it first',
  earlier: 'the server held this text before and moved on, so the repository’s file is behind',
};
const loadable = (t: PackTopic): boolean => t.state === 'new' || t.state === 'changed';

/** The notes one load may take, in the pack's order (book, chapter), narrowed as the admin asked. */
export function toLoad(topics: PackTopic[], o: { book?: string | undefined; slugs?: string[] | undefined; except?: string[] | undefined }): PackTopic[] {
  const named = o.slugs?.length ? new Set(o.slugs) : null;
  const skip = new Set(o.except);
  return topics.filter((t) => loadable(t) && !skip.has(t.slug) && (!o.book || t.book === o.book) && (!named || named.has(t.slug)));
}

/** A line for each slug asked for that is not loaded, so none vanishes without a word. */
export function passedOver(topics: PackTopic[], slugs: string[] = []): string[] {
  const by = new Map(topics.map((t) => [t.slug, t] as const));
  return slugs.flatMap((s) => {
    const t = by.get(s);
    if (!t) return [`${s}: this server ships no such note`];
    return t.state === 'new' || t.state === 'changed' ? [] : [`${s}: ${PASSED[t.state]}`];
  });
}

/** What a note's load changes for a reader, in a few words. */
export const loadLine = (d: PackTopicDetail): string => {
  const gone = d.learnerState === 'withdrawn' ? 'WITHDRAWN from learners now · ' : '';
  const what = d.onlyConcepts === null ? 'never published' : d.onlyConcepts ? 'only concepts and their links change' : `WORDING CHANGES (${d.changes?.added.length ?? 0} blocks added, ${d.changes?.removed.length ?? 0} removed)`;
  return `${d.title} · ${gone}${what} · ${d.links} link${d.links === 1 ? '' : 's'}, teaches ${d.concepts?.declared.length ?? 0} · ${shortHash(d.contentHash)}`;
};

/**
 * Why a bulk load leaves a note for its own decision: the server may hold the newer words (a correction signed off
 * there), or someone took the note away. Naming it in `slugs` is that decision.
 */
export function needsNaming(d: PackTopicDetail): string | null {
  if (d.state === 'new') return null;
  if (d.learnerState === 'withdrawn') return 'it was withdrawn from learners: name it in slugs to load it again';
  if (d.learnerState === 'unpublished') return 'its earlier drafts were discarded: name it in slugs to load it';
  return d.onlyConcepts ? null : 'its wording differs from the live version, which may be the newer one: compare them, then name it in slugs';
}

async function collect(api: ApiCaller, queue: PackTopic[], limit: number, named: boolean) {
  const picked: PackTopicDetail[] = [];
  const leftOut: string[] = [];
  let read = 0;
  while (read < queue.length && picked.length < limit) {
    const next = queue.slice(read, read + Math.min(READS_AT_ONCE, limit - picked.length));
    read += next.length;
    for (const d of await Promise.all(next.map((t) => callJson<PackTopicDetail>(api, { method: 'GET', path: `${A}/${seg(t.slug)}` })))) {
      const why = named ? null : needsNaming(d);
      if (why) leftOut.push(`${d.slug}: ${why}`);
      else if (d.issues.length) leftOut.push(`${d.slug}: ${d.issues[0]!.path}: ${d.issues[0]!.message}`);
      else picked.push(d);
    }
  }
  return { picked, leftOut, read };
}

const loadDrafts = writeTool({
  name: 'load_topic_drafts',
  title: 'Load notes from the repository as drafts',
  description:
    `Loads up to ${MAX_LOAD} reviewed notes from the repository’s content folder, as this server ships it, as drafts: for a change merged across many notes, when nobody should resend whole documents. It takes the notes that differ from what is stored, in book order; narrow it with book or slugs, set some aside with except. In bulk it loads new notes and those where only concept links change; one whose wording differs from the live version, or that was withdrawn, is left out and named, and loads only when named in slugs. A note with a draft open is never overwritten. Learners see nothing until publish_topics. Run it again for the next batch. This only PREVIEWS the change; nothing changes until the admin confirms.`,
  capability: 'content.write',
  tier: 'draft',
  input: z.object({
    book: Slug.optional(),
    slugs: z.array(Slug).min(1).max(300).optional(),
    except: z.array(Slug).max(300).optional(),
    limit: z.number().int().min(1).max(MAX_LOAD).optional(),
  }),
  async prepare({ api }, input): Promise<PreparedChange> {
    const { topics, unreadable } = await callJson<PackList>(api, { method: 'GET', path: A });
    const queue = toLoad(topics, input);
    const passed = passedOver(topics, input.slugs);
    if (!queue.length) throw new ToolRefusal('MCP_NOTHING_TO_LOAD', `No note there differs from what is stored.${passed.length ? ` ${capList(passed).join('; ')}.` : ''}`);
    const { picked, leftOut, read } = await collect(api, queue, input.limit ?? MAX_LOAD, Boolean(input.slugs?.length));
    if (!picked.length) throw new ToolRefusal('MCP_NOTHING_TO_LOAD', `None of the ${read} note(s) read can be loaded: ${capList(leftOut).join('; ')}`);
    const reworded = picked.filter((d) => d.onlyConcepts === false);
    return {
      headline: `Load ${picked.length} note${picked.length === 1 ? '' : 's'} from the repository as drafts`,
      facts: [
        { label: 'To load', value: `${queue.length} note(s) differ; this card loads ${picked.length}, ${leftOut.length} left out, ${queue.length - read} for the next card` },
        ...picked.map((d, i) => ({ label: `${i + 1}. ${d.book} ch ${d.chapter}`, value: loadLine(d) })),
      ],
      impact: 'Drafts only: learners see no change until they are signed off.',
      warnings: [
        ...(reworded.length ? [`The wording changes in ${reworded.length}: ${capList(reworded.map((d) => d.slug)).join(', ')}.`] : []),
        ...capList(leftOut.map((l) => `Left out ${l}.`)),
        ...capList(passed.map((p) => `Not loaded: ${p}.`)),
        ...(unreadable.length ? [`${unreadable.length} file(s) do not pass this server’s rules: ${capList(unreadable, 5).join(', ')}.`] : []),
        'If a step is refused, the batch stops there: ask again for the rest.',
      ],
      undo: 'discard_topic_draft removes a draft.',
      steps: picked.map((d) => ({
        method: 'POST' as const,
        path: `${A}/${seg(d.slug)}/draft`,
        body: { contentHash: d.contentHash, liveHash: d.live?.contentHash ?? null },
        label: `Load ${d.slug}`,
      })),
    };
  },
});

export const PACK_TOOLS: AdminTool[] = [loadDrafts];
