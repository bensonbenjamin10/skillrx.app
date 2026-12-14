import { type ListenItem, type ListenNoteStatus, type ListenScriptResponse, type ListenStatus, SegmentId } from '@skillrx/contracts';
import { z } from 'zod';
import { callJson, seg } from '../mcp-api';
import { type AdminTool, type PreparedChange, type ReadResult, readTool, writeTool } from '../mcp-tool-types';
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

const SCRIPT_WORDS: Record<ListenNoteStatus['script'], string> = { built: 'built', waiting: 'not built yet (within a minute of publish)', failed: 'could not be built' };
const noteRow = (n: ListenNoteStatus): string[] => [
  n.slug,
  `v${n.version}`,
  n.script === 'built' ? `${n.ready} of ${n.ready + n.recording + n.pending + n.failed + n.stale}` : SCRIPT_WORDS[n.script],
  String(n.recording + n.stale),
  String(n.pending),
  String(n.failed),
  [n.scriptError, ...n.errors.map((e) => `${e.code} ×${e.rows}`)].filter(Boolean).join(', ') || '—',
];
const voiceLine = (s: ListenStatus) => {
  const v = s.voices.find((x) => x.voice === 'standard')!;
  return v.bound ? `${v.key} · ${v.spentToday} of ${v.budget} characters today${v.pausedUntil ? ` · paused until ${v.pausedUntil}` : ''}` : 'not bound on this server: nothing is recorded';
};
const complete = (n: ListenNoteStatus) => n.script === 'built' && n.recording + n.pending + n.failed + n.stale === 0 && (n.ready > 0 || n.queuedFor !== null);
/** Every live note's files are ready in the Standard voice (or one note's). */
const allReady = (s: ListenStatus) => s.notes.every(complete);
/** Rows the card lists for every note at once: the notes still waiting or failing, the first 50. */
const ROWS_MAX = 50;

/** The card for recordings: the voice, then a row per note. Exported for its test. */
export function statusCard(s: ListenStatus, slug?: string): ReadResult {
  const bound = s.voices.find((x) => x.voice === 'standard')!.bound;
  const failing = s.notes.filter((n) => n.failed || n.script === 'failed');
  const what = slug ? `“${slug}”` : `${s.notes.length} live note${s.notes.length === 1 ? '' : 's'}`;
  return {
    summary: `Listen recordings for ${what}: ${bound ? (allReady(s) ? 'everything is recorded' : `${s.notes.filter(complete).length} fully recorded, ${failing.length} with failures`) : 'no Standard voice is bound on this server'}.`,
    view: {
      kind: 'card',
      title: slug ? `Listen recordings: ${slug}` : 'Listen recordings',
      subtitle: 'Standard voice',
      tone: !bound || failing.length ? 'warn' : allReady(s) ? 'good' : 'neutral',
      facts: [
        { label: 'Standard voice', value: voiceLine(s) },
        { label: 'Teacher’s voice', value: 'not built yet (R1-25 P3)' },
        { label: 'Fully recorded', value: `${s.notes.filter(complete).length} of ${s.notes.length} live note${s.notes.length === 1 ? '' : 's'}` },
      ],
      table: { columns: ['Note', 'Version', 'Files ready', 'Recording', 'Waiting', 'Failed', 'Errors'], rows: (slug ? s.notes : s.notes.filter((n) => !complete(n)).slice(0, ROWS_MAX)).map(noteRow) },
      notes: [
        'Recording needs no act: a publish is enough, and a note becomes listenable section by section within minutes.',
        'Failed files leave their sections (or checks) to be read on screen; record_listen tries them again.',
        ...(slug ? [] : ['Only notes still waiting or failing are listed (the first 50); pass a slug for one note.']),
      ],
    },
    data: capped(s),
  };
}

const statusOf = (api: Parameters<typeof callJson>[0], slug?: string) =>
  callJson<ListenStatus>(api, { method: 'GET', path: '/v1/admin/content/listen/status', ...(slug ? { query: { topic: slug } } : {}) });

const listenStatus = readTool({
  name: 'listen_status',
  title: 'Check Listen recordings',
  description:
    'How far Listen’s audio is, for every live note or one (by slug): whether its script is built, how many of its files (sections, questions, the fixed phrases) are recorded in the Standard voice, recording, waiting or failed, the last error codes, whether the voice is bound on this server, and today’s characters against the daily budget. Read only.',
  capability: 'ops.read',
  tier: 'read',
  input: z.object({ slug: Slug.optional() }),
  async run({ api }, input) {
    return statusCard(await statusOf(api, input.slug), input.slug);
  },
});

const recordListen = writeTool({
  name: 'record_listen',
  title: 'Record a note’s Listen audio again',
  description:
    'For one live note (by slug): failedOnly true (the default) tries its failed files again, and files whose recording was cut off by a restart; a script that could not be built is built again. failedOnly false records every file of the note again, which costs again and leaves sections unplayable until each is recorded: use it only when the audio itself is wrong. Refused if no voice is bound on this server.',
  capability: 'content.write',
  tier: 'draft',
  input: z.object({ slug: Slug, failedOnly: z.boolean().default(true) }),
  async prepare({ api }, input): Promise<PreparedChange> {
    // Also refuses a note that is not live (404), before anything is proposed.
    const s = await statusOf(api, input.slug);
    const n = s.notes[0]!;
    const v = s.voices.find((x) => x.voice === 'standard')!;
    const files = n.ready + n.recording + n.pending + n.failed + n.stale;
    return {
      headline: input.failedOnly ? `Try “${input.slug}”’s failed Listen files again` : `Record all of “${input.slug}”’s Listen audio again`,
      facts: [
        { label: 'Note', value: `${n.slug} v${n.version}` },
        { label: 'Files ready', value: `${n.ready} of ${files}` },
        { label: 'Failed', value: String(n.failed + (n.script === 'failed' ? 1 : 0)) },
        { label: 'Standard voice', value: voiceLine(s) },
      ],
      impact: input.failedOnly
        ? 'Failed files are tried again within a minute; doctors keep every section already recorded.'
        : `All ${files} files are recorded again (about ${n.chars} characters, paid again); each section is unplayable until its file is recorded, a few minutes in all.`,
      warnings: [...(v.bound ? [] : ['No Standard voice is bound on this server: the change will be refused.']), ...(input.failedOnly ? [] : ['Records the whole note again: paid voice use.'])],
      undo: null,
      tierLabel: input.failedOnly ? 'Failed files are tried again' : 'The whole note is recorded again',
      steps: [{ method: 'POST', path: `/v1/admin/content/topics/${seg(input.slug)}/listen/record`, body: { voice: 'standard', failedOnly: input.failedOnly }, label: input.failedOnly ? 'Try failed files again' : 'Record again' }],
      after: { tool: 'listen_status', args: { slug: input.slug } },
    };
  },
});

export const LISTEN_TOOLS: AdminTool[] = [listenScript, listenStatus, recordListen];
