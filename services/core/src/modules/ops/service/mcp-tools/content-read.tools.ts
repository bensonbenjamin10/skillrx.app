import { type AuditEntry, type BookList, type CardReportList, mediaNotLiveYet, type NoteReportList, type TopicRead, type ValidateResponse } from '@skillrx/contracts';
import { z } from 'zod';
import { callJson, seg } from '../mcp-api';
import { type AdminTool, readTool } from '../mcp-tool-types';
import { capped, changeLine, conceptFacts, getDraft, heldMedia, listTopics, outline, shortHash, Slug, STATE_WORDS, when } from './shared';

const listBooks = readTool({
  name: 'list_books',
  title: 'List books',
  description: 'Lists the textbooks topics hang off, with how many topics each has, how many are live and how many have drafts.',
  capability: 'content.read',
  tier: 'read',
  input: z.object({}),
  async run({ api }) {
    const [live, topics] = await Promise.all([callJson<BookList>(api, { method: 'GET', path: '/v1/books' }), listTopics(api)]);
    const slugs = [...new Set([...live.books.map((b) => b.slug), ...topics.map((t) => t.book)])].sort();
    const rows = slugs.map((slug) => {
      const b = live.books.find((x) => x.slug === slug);
      const mine = topics.filter((t) => t.book === slug);
      return { slug, title: b ? `${b.title} ${b.edition}` : '(no live topic yet)', pages: !b ? '—' : b.pagesVerified ? 'Verified' : 'Not verified', topics: mine.length, live: mine.filter((t) => t.learnerState === 'live').length, drafts: mine.filter((t) => t.draft).length };
    });
    return {
      summary: `${rows.length} book${rows.length === 1 ? '' : 's'}.`,
      view: { kind: 'card', title: 'Books', table: { columns: ['Book', 'Title', 'Pages', 'Topics', 'Live', 'Drafts'], rows: rows.map((r) => [r.slug, r.title, r.pages, String(r.topics), String(r.live), String(r.drafts)]) }, notes: ['A book appears here once it has a topic or a live note.'] },
      data: rows,
    };
  },
});

const STATES = ['live', 'withdrawn', 'unpublished', 'has_draft'] as const;
const listTopicsTool = readTool({
  name: 'list_topics',
  title: 'List topics',
  description: 'Lists every topic with what learners see (live, withdrawn, not published), the live version and its reviewer, and any draft with its content hash. Filter by book slug or state.',
  capability: 'content.read',
  tier: 'read',
  input: z.object({ book: Slug.optional(), state: z.enum(STATES).optional() }),
  async run({ api }, input) {
    const all = await listTopics(api);
    const rows = all.filter(
      (t) => (!input.book || t.book === input.book) && (!input.state || (input.state === 'has_draft' ? t.draft !== null : t.learnerState === input.state)),
    );
    return {
      summary: `${rows.length} topic${rows.length === 1 ? '' : 's'}${input.state ? ` (${input.state})` : ''}.`,
      view: {
        kind: 'card',
        title: 'Topics',
        subtitle: input.book ? `Book ${input.book}` : undefined,
        table: {
          columns: ['Topic', 'Ch.', 'Learners see', 'Live', 'Draft'],
          rows: rows.map((t) => [
            `${t.title} (${t.slug})`,
            String(t.chapter),
            STATE_WORDS[t.learnerState],
            t.live ? `v${t.live.version} · ${t.live.reviewedBy}` : '—',
            t.draft ? `v${t.draft.version} · ${shortHash(t.draft.contentHash)}` : '—',
          ]),
        },
      },
      data: rows,
    };
  },
});

const getTopicDraft = readTool({
  name: 'get_topic_draft',
  title: 'Show a topic’s draft',
  description:
    'Shows a topic’s draft: version, full content hash (the one a sign-off names), counts, block ids kept/added/removed against the live version, and its outline. Pass includeDocument: true to read the whole note for review.',
  capability: 'content.read',
  tier: 'read',
  input: z.object({ slug: Slug, includeDocument: z.boolean().optional() }),
  async run({ api }, { slug, includeDocument }) {
    const d = await getDraft(api, slug);
    const held = await heldMedia(api, d.draft.document.blocks);
    const doc = d.draft.document;
    const media = mediaNotLiveYet(doc.blocks, held);
    return {
      summary: `Draft v${d.draft.version} of ${d.topic.title}, hash ${d.draft.contentHash}. Learners see: ${STATE_WORDS[d.topic.learnerState]}.`,
      view: {
        kind: 'card',
        title: d.topic.title,
        subtitle: `Draft v${d.draft.version} · learners don’t see drafts`,
        badges: [STATE_WORDS[d.topic.learnerState]],
        facts: [
          { label: 'Content hash', value: d.draft.contentHash },
          { label: 'Updated', value: when(d.draft.updatedAt) },
          { label: 'Contents', value: `${doc.blocks.length} blocks · ${doc.questions.length} questions · ${doc.cards.length} cards` },
          { label: 'Against live', value: changeLine(d.changes) },
          ...conceptFacts(d.concepts),
          ...(media.length ? [{ label: 'Cannot be signed off yet', value: `${media.length} media block(s) or slot(s): ${media.map((m) => m.message).join('; ')}` }] : []),
          { label: 'Source', value: `${d.topic.book} ch. ${doc.topic.chapter}, pp. ${doc.source.pages.from}${doc.source.pages.to ? `–${doc.source.pages.to}` : ''}; drafted by ${doc.drafting.model}` },
        ],
        table: { columns: ['Outline', 'Block'], rows: outline(doc) },
      },
      data: { topic: d.topic, draft: { version: d.draft.version, contentHash: d.draft.contentHash, updatedAt: d.draft.updatedAt }, changes: d.changes, concepts: d.concepts, ...(includeDocument ? { document: capped(doc) } : {}) },
    };
  },
});

/** The live note's concepts as card facts: what it teaches, and what it links that is taught elsewhere. */
const liveConcepts = (t: TopicRead): Array<{ label: string; value: string }> => {
  const cs = t.concepts ?? [];
  const here = cs.filter((c) => c.here).map((c) => c.slug);
  const there = cs.filter((c) => !c.here).map((c) => `${c.slug} (${c.home.title})`);
  return [...(here.length ? [{ label: 'Teaches (concepts)', value: here.join(', ') }] : []), ...(there.length ? [{ label: 'Links concepts taught in', value: there.join(', ') }] : [])];
};

const getTopicLive = readTool({
  name: 'get_topic_live',
  title: 'Show what learners see',
  description: 'Shows the live, signed-off note of a topic exactly as learners get it: version, trust line (reviewer, book, chapter, pages), and counts. NOT_FOUND means learners see nothing.',
  capability: 'content.read',
  tier: 'read',
  input: z.object({ slug: Slug }),
  async run({ api }, { slug }) {
    const t = await callJson<TopicRead>(api, { method: 'GET', path: `/v1/topics/${seg(slug)}` });
    const tr = t.trust;
    return {
      summary: `${t.topic.title} is live at v${t.version.number}, reviewed by ${tr.reviewedBy}.`,
      view: {
        kind: 'card',
        title: t.topic.title,
        subtitle: `Live v${t.version.number} · published ${when(t.version.publishedAt)}`,
        tone: 'good',
        badges: ['Live'],
        facts: [
          { label: 'Trust line', value: `Reviewed by ${tr.reviewedBy} · ${when(tr.reviewedAt)}` },
          { label: 'Source', value: `${tr.book.title} ${tr.book.edition}, ch. ${tr.chapter.number} ${tr.chapter.title}${tr.pages ? `, pp. ${tr.pages.from}${tr.pages.to ? `–${tr.pages.to}` : ''}` : ' (pages not verified, so not shown)'}` },
          { label: 'Guidelines', value: tr.guidelines.join('; ') || '—' },
          { label: 'Contents', value: `${t.blocks.length} blocks · ${t.questions.length} questions · ${t.cards.length} cards · ${t.warmup.length} warm-up` },
          ...liveConcepts(t),
        ],
      },
      data: { topic: t.topic, version: t.version, trust: tr, counts: { blocks: t.blocks.length, questions: t.questions.length, cards: t.cards.length }, concepts: t.concepts ?? [] },
    };
  },
});

const validateTopic = readTool({
  name: 'validate_topic',
  title: 'Check a topic document',
  description:
    'Dry run of an import: checks a whole topic document (the JSON in content/<specialty>/<slug>.json) against the import contract and the content rules. Writes nothing. Returns up to 50 problems with their paths, or the hash and block-id changes it would have.',
  capability: 'content.read',
  tier: 'read',
  input: z.object({ document: z.record(z.string(), z.unknown()) }),
  async run({ api }, { document }) {
    const v = await callJson<ValidateResponse>(api, { method: 'POST', path: '/v1/admin/content/validate', body: document });
    if (!v.valid)
      return {
        summary: `Not valid: ${v.issues.length} problem${v.issues.length === 1 ? '' : 's'}. Fix them and check again.`,
        view: { kind: 'card', title: 'Not ready to import', tone: 'warn', table: { columns: ['Where', 'Problem'], rows: v.issues.map((i) => [i.path, i.message]) } },
        data: v,
      };
    const s = v.summary!;
    return {
      summary: `Valid. ${s.slug}: hash ${s.contentHash}, ${s.blocks} blocks, ${s.questions} questions, ${s.cards} cards.`,
      view: {
        kind: 'card',
        title: `Ready to import: ${s.slug}`,
        tone: 'good',
        facts: [
          { label: 'Content hash', value: s.contentHash },
          { label: 'Contents', value: `${s.blocks} blocks · ${s.questions} questions · ${s.cards} cards` },
          { label: 'Against live', value: changeLine(s.changes) },
          ...conceptFacts(s.concepts),
        ],
      },
      data: v,
    };
  },
});

const listAudit = readTool({
  name: 'list_audit',
  title: 'Show the content audit trail',
  description: 'The newest content audit rows (who imported, replaced, discarded, signed off or withdrew what, and when), newest first.',
  capability: 'content.read',
  tier: 'read',
  input: z.object({ limit: z.number().int().min(1).max(100).optional() }),
  async run({ api }, { limit }) {
    const { entries } = await callJson<{ entries: Array<z.infer<typeof AuditEntry>> }>(api, { method: 'GET', path: '/v1/admin/content/audit' });
    const rows = entries.slice(0, limit ?? 30);
    return {
      summary: `${rows.length} audit row${rows.length === 1 ? '' : 's'}, newest first.`,
      view: { kind: 'card', title: 'Content audit', table: { columns: ['When', 'Action', 'Target', 'Version'], rows: rows.map((e) => [when(e.at), e.action, e.target, e.version === null ? '—' : `v${e.version}`]) } },
      data: rows,
    };
  },
});

const listCardReports = readTool({
  name: 'list_card_reports',
  title: 'Show reported cards',
  description: 'Recall cards doctors reported as wrong, grouped by topic, live version and source block, newest first: how many reports and doctors, whether they saw the live note or the faces pinned when the card was made, and their reasons. Names no doctor.',
  capability: 'content.read',
  tier: 'read',
  input: z.object({ limit: z.number().int().min(1).max(100).optional() }),
  async run({ api }, { limit }) {
    const { groups } = await callJson<CardReportList>(api, { method: 'GET', path: '/v1/admin/card-reports' });
    const rows = groups.slice(0, limit ?? 30);
    return {
      summary: rows.length ? `${rows.length} reported source${rows.length === 1 ? '' : 's'}, newest first.` : 'No card has been reported.',
      view: {
        kind: 'card',
        title: 'Reported cards',
        table: {
          columns: ['Latest', 'Topic', 'Version', 'Source', 'Reports', 'Doctors', 'Shown', 'Reasons'],
          rows: rows.map((g) => [when(g.latestAt), g.topicSlug, `v${g.topicVersion}`, `${g.sourceKind} ${g.sourceId}`, String(g.reports), String(g.doctors), g.shown.join(', '), g.reasons.join(' | ') || '—']),
        },
        notes: ['"pinned" means the doctor saw the card as it was made, not the live note (its source left the note, or its key changed).'],
      },
      data: rows,
    };
  },
});

const listNoteReports = readTool({
  name: 'list_note_reports',
  title: 'Show errors reported in notes',
  description: 'Errors doctors reported in a note or one of its questions, grouped by topic, the version they read and the question or block, newest first: how many reports and doctors, what looked wrong, and their own words. Names no doctor.',
  capability: 'content.read',
  tier: 'read',
  input: z.object({ limit: z.number().int().min(1).max(100).optional() }),
  async run({ api }, { limit }) {
    const { groups } = await callJson<NoteReportList>(api, { method: 'GET', path: '/v1/admin/note-reports', query: { limit: limit ?? 30 } });
    const rows = groups;
    return {
      summary: rows.length ? `${rows.length} reported place${rows.length === 1 ? '' : 's'}, newest first.` : 'No error has been reported.',
      view: {
        kind: 'card',
        title: 'Errors reported in notes',
        table: {
          columns: ['Latest', 'Topic', 'Version', 'Where', 'Reports', 'Doctors', 'What', 'Their words'],
          rows: rows.map((g) => [when(g.latestAt), g.topicSlug, `v${g.topicVersion}`, `${g.kind} ${g.targetId}`, String(g.reports), String(g.doctors), g.what.join(', '), g.words.join(' | ') || '—']),
        },
      },
      data: rows,
    };
  },
});

export const CONTENT_READ_TOOLS: AdminTool[] = [listBooks, listTopicsTool, getTopicDraft, getTopicLive, validateTopic, listAudit, listCardReports, listNoteReports];
