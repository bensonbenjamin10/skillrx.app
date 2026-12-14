import { type ListenItem, type ListenScriptResponse, SegmentId } from '@skillrx/contracts';
import { z } from 'zod';
import { callJson, seg } from '../mcp-api';
import { type AdminTool, type ReadResult, readTool } from '../mcp-tool-types';
import { capped, Slug } from './shared';

const DEPTH_WORDS: Record<string, string> = { mbbs: 'MBBS', pg: 'PG', resident: 'Resident', practice: 'Practice' };
const depthWord = (d: string | null) => (d === null ? 'every block (a segment the note does not serve)' : (DEPTH_WORDS[d] ?? d));

/** One item as a row: where it is, what kind, and what the voice says (or what the app does there). */
function itemRow(section: string, i: ListenItem): string[] {
  switch (i.kind) {
    case 'sentence':
      return [section, i.id, `${i.range ? 'Note' : 'Note, composed'}${i.reveals ? `, held until ${i.reveals} is answered` : i.reveal ? ', a reveal' : ''}`, i.spoken];
    case 'line':
      return [section, i.id, 'Our line', i.spoken];
    case 'check':
      return [section, i.block, 'Check', `Asks ${i.questionId} (${Object.entries(i.keys).map(([n, k]) => `${n} = ${k}`).join(', ')})`];
    case 'media':
      return [section, i.block, i.media === 'video' ? 'Video' : 'Lesson', i.playable ? `Offers to play its sound (${i.durationSec} s)` : `Added to Watch later (${i.durationSec} s)`];
  }
}

/** The card for a note's script: counts, the "Rx" places, and every item in order. Exported for its test. */
export function scriptCard(s: ListenScriptResponse): ReadResult {
  const items = s.sections.flatMap((x) => x.items);
  const count = (k: ListenItem['kind']) => items.filter((i) => i.kind === k).length;
  const variants = s.sections.reduce((n, x) => n + x.variants, 0);
  const minutes = Math.max(1, Math.round(s.sections.reduce((n, x) => n + x.chars, 0) / 900));
  return {
    summary: `Listen says ${count('sentence') + count('line')} sentences in ${s.sections.length} sections of “${s.title}” (v${s.version}) for ${depthWord(s.depth)}, about ${minutes} minute${minutes === 1 ? '' : 's'}; ${s.chars} characters to record in all.${s.rxSaid.length ? ` It says “Rex” for “Rx” in ${s.rxSaid.length} place${s.rxSaid.length === 1 ? '' : 's'}.` : ''}`,
    view: {
      kind: 'card',
      title: `What Listen says: ${s.title}`,
      subtitle: `v${s.version} · heard as ${depthWord(s.depth)} · nothing recorded yet`,
      tone: s.rxSaid.length ? 'warn' : 'neutral',
      facts: [
        { label: 'Sections', value: String(s.sections.length) },
        { label: 'Sentences (note · our lines)', value: `${count('sentence')} · ${count('line')}` },
        { label: 'Checks · videos and lessons', value: `${count('check')} · ${count('media')}` },
        { label: 'Length (rough)', value: `about ${minutes} min` },
        { label: 'Recordings a voice needs', value: `${variants} section${variants === 1 ? '' : 's'} (depth variants included), ${s.questions.length} question${s.questions.length === 1 ? '' : 's'}, 1 phrases file` },
        { label: 'Characters to record', value: String(s.chars) },
        ...(s.rxSaid.length ? [{ label: 'Says “Rex” for “Rx” at', value: s.rxSaid.join(', ') }] : []),
        { label: 'Rules · lexicon', value: `v${s.rulesVersion} · ${s.lexiconHash.slice(0, 12)}` },
      ],
      table: { columns: ['Section', 'Item', 'Kind', 'Says'], rows: s.sections.flatMap((x) => x.items.map((i) => itemRow(x.title, i))) },
      notes: [
        '“Note” is the note’s own sentence (the reading line tints those words); “Note, composed” is built from the note’s words (a table row with its headers, a branch); “Our line” is ours.',
        'The spoken text is after the pronunciation lexicon. Fix a word by fixing the note, or the lexicon (an engineer’s change).',
        ...(s.served.length ? [`Pass segment (${s.served.join(', ')}) to hear the note at that depth.`] : []),
      ],
    },
    data: capped(s),
  };
}

const listenScript = readTool({
  name: 'listen_script',
  title: 'Show what Listen will say for a note',
  description:
    'For a live note (by slug), exactly what Listen mode will say, section by section and sentence by sentence, after the pronunciation lexicon ("Rx" is said "Rex"), with where checks are asked and where a video or lesson sits; its questions’ spoken files and the fixed phrases are in the data. Pass segment (mbbs, pg, resident, practice) to hear it at that depth; left out, every block. Read only: nothing is recorded and no voice is called. Use it to check a note, and every place it writes "Rx", before recording.',
  capability: 'content.read',
  tier: 'read',
  input: z.object({ slug: Slug, segment: SegmentId.optional() }),
  async run({ api }, input) {
    const s = await callJson<ListenScriptResponse>(api, { method: 'GET', path: `/v1/admin/content/topics/${seg(input.slug)}/listen-script`, ...(input.segment ? { query: { segment: input.segment } } : {}) });
    return scriptCard(s);
  },
});

export const LISTEN_TOOLS: AdminTool[] = [listenScript];
