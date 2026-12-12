import type { SearchIndexStatus } from '@skillrx/contracts';
import { z } from 'zod';
import { callJson } from '../mcp-api';
import { type AdminTool, type PreparedChange, readTool, writeTool } from '../mcp-tool-types';

const facts = (s: SearchIndexStatus) => [
  { label: 'Live notes indexed', value: `${s.indexedTopics} of ${s.liveTopics}` },
  { label: 'Passages', value: String(s.passages) },
  { label: 'Findable by meaning', value: `${s.embedded} of ${s.passages}` },
  { label: 'Waiting', value: String(s.waiting) },
  { label: 'Refused by the model', value: String(s.failing) },
  { label: 'Model', value: s.model },
];

const checkIndex = readTool({
  name: 'check_search_index',
  title: 'Check the search index',
  description:
    'How far SkillRx’s search index is: how many live notes are indexed, how many passages can be found by meaning (the rest by keywords only), how many wait for the model, and how many the model refused.',
  capability: 'ops.read',
  tier: 'read',
  input: z.object({}),
  async run({ api }) {
    const s = await callJson<SearchIndexStatus>(api, { method: 'GET', path: '/v1/admin/search/index' });
    const complete = s.indexedTopics === s.liveTopics && s.embedded === s.passages;
    return {
      summary: complete ? `Search is complete: ${s.passages} passages of ${s.liveTopics} notes.` : `Search is catching up: ${s.embedded} of ${s.passages} passages findable by meaning, ${s.indexedTopics} of ${s.liveTopics} notes indexed.`,
      view: { kind: 'card', title: complete ? 'Search is up to date' : 'Search is catching up', tone: s.failing ? 'warn' : complete ? 'good' : 'neutral', facts: facts(s) },
      data: s,
    };
  },
});

const reindex = writeTool({
  name: 'reindex_search',
  title: 'Rebuild search for a note or all notes',
  description:
    'Drops the meaning vectors of one live note (by its slug) or of every note, so search embeds them again within minutes. Use after the embedding model changes or when passages were refused. Keyword search keeps working meanwhile.',
  capability: 'content.write',
  tier: 'draft',
  input: z.object({ topic: z.string().min(1).max(64).optional() }),
  async prepare({ api }, input): Promise<PreparedChange> {
    const s = await callJson<SearchIndexStatus>(api, { method: 'GET', path: '/v1/admin/search/index' });
    return {
      headline: input.topic ? `Rebuild search for “${input.topic}”` : 'Rebuild search for every note',
      facts: [{ label: 'Notes', value: input.topic ?? `all ${s.liveTopics}` }, ...facts(s)],
      impact: 'Those passages are found by keywords only until the model has embedded them again (usually a few minutes). Doctors lose nothing else.',
      warnings: input.topic ? [] : [`Every passage (${s.passages}) is embedded again: a few cents of model use.`],
      undo: 'Nothing to undo: the vectors come back on their own.',
      steps: [{ method: 'POST', path: '/v1/admin/search/reindex', body: input.topic ? { topic: input.topic } : {}, label: 'Rebuild search' }],
      after: { tool: 'check_search_index', args: {} },
    };
  },
});

export const SEARCH_TOOLS: AdminTool[] = [checkIndex, reindex];
