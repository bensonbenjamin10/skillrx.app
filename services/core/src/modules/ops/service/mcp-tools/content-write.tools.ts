import { type AdminTopicDetail, type BookList, type Me, mediaNotLiveYet, type StoredBookContents, UpsertBookBody, UpsertChapterBody, type ValidateResponse } from '@skillrx/contracts';
import { z } from 'zod';
import { ApiCallError, type ApiCaller, callJson, seg } from '../mcp-api';
import { type AdminTool, type PreparedChange, ToolRefusal, writeTool } from '../mcp-tool-types';
import { changeLine, conceptFacts, conceptWarnings, getDraft, heldMedia, listTopics, Slug, STATE_WORDS } from './shared';

const A = '/v1/admin/content';
const Document = z.record(z.string(), z.unknown()).describe('The whole topic document (the JSON file in content/<specialty>/<slug>.json).');

/** Validates a document first, so a preview never offers a change the route would refuse. */
async function validated(api: ApiCaller, document: Record<string, unknown>) {
  const v = await callJson<ValidateResponse>(api, { method: 'POST', path: `${A}/validate`, body: document });
  if (!v.valid || !v.summary) {
    const list = v.issues.slice(0, 8).map((i) => `${i.path}: ${i.message}`).join('; ');
    throw new ToolRefusal('MCP_DOCUMENT_INVALID', `The document has ${v.issues.length} problem(s): ${list}. Run validate_topic for the full list.`);
  }
  return v.summary;
}

const draftFacts = (s: NonNullable<ValidateResponse['summary']>) => [
  { label: 'Content hash', value: s.contentHash },
  { label: 'Contents', value: `${s.blocks} blocks · ${s.questions} questions · ${s.cards} cards` },
  { label: 'Against live', value: changeLine(s.changes) },
  ...conceptFacts(s.concepts),
];

const upsertBook = writeTool({
  name: 'upsert_book',
  title: 'Add or update a book',
  description: 'Creates or updates a textbook (title, edition, short label for page refs like "H21", curriculum specialty id). Set pagesVerified false for a book whose chapter pages are placeholders, not checked against the print: learners then see no pages; left out, the book keeps what it has. Notes already live keep the book details they were signed off with.',
  capability: 'content.write',
  tier: 'draft',
  input: UpsertBookBody.extend({ slug: Slug }),
  async prepare({ api }, { slug, ...body }): Promise<PreparedChange> {
    const was = (await callJson<BookList>(api, { method: 'GET', path: '/v1/books' })).books.find((b) => b.slug === slug);
    return {
      headline: `${was ? 'Update' : 'Add'} the book ${slug}`,
      facts: [
        { label: 'Title', value: body.title, before: was?.title },
        { label: 'Edition', value: body.edition, before: was?.edition },
        { label: 'Short label', value: body.shortLabel, before: was?.shortLabel },
        { label: 'Specialty', value: body.specialtyId, before: was?.specialtyId },
        ...(body.pagesVerified === undefined ? [] : [{ label: 'Pages', value: body.pagesVerified ? 'Verified: learners see them' : 'Not verified: learners see none', ...(was ? { before: was.pagesVerified ? 'Verified' : 'Not verified' } : {}) }]),
      ],
      impact: 'The catalogue changes. Notes already live keep the book details they were signed off with.',
      warnings: [],
      undo: 'Run it again with the old values.',
      steps: [{ method: 'PUT', path: `${A}/books/${seg(slug)}`, body, label: `Save book ${slug}` }],
      after: { tool: 'list_books', args: {} },
    };
  },
});

const upsertChapter = writeTool({
  name: 'upsert_chapter',
  title: 'Add or update a chapter',
  description: 'Creates or updates a chapter of a book (number, title, page range, and the part of the book it sits in, which the Library groups by). The book must exist. Leave part out to keep the one it has. Not for a book whose contents were imported from its contents file: its chapters change only with import_book_contents.',
  capability: 'content.write',
  tier: 'draft',
  input: UpsertChapterBody.extend({ book: Slug, number: z.number().int().min(1).max(999_999) }),
  async prepare({ api }, { book, number, ...body }): Promise<PreparedChange> {
    // A book whose contents were imported has numbered parts: the route would refuse, so no card is offered.
    const stored = await callJson<StoredBookContents>(api, { method: 'GET', path: `${A}/books/${seg(book)}/contents` }).catch((e: unknown) => {
      if (e instanceof ApiCallError && e.status === 404) throw new ToolRefusal('MCP_NO_BOOK', `There is no book "${book}". Add it with upsert_book first.`);
      throw e;
    });
    if (stored.parts.length)
      throw new ToolRefusal('MCP_BOOK_IMPORTED', `The chapters of ${book} come from its contents file. Change the file in the repository and import it with import_book_contents.`);
    return {
      headline: `Save chapter ${number} of ${book}`,
      facts: [
        { label: 'Title', value: body.title },
        { label: 'Pages', value: `${body.pages.from}${body.pages.to ? `–${body.pages.to}` : ''}` },
        ...(body.part !== undefined ? [{ label: 'Part', value: body.part ?? 'None' }] : []),
      ],
      impact: 'The catalogue changes. Notes already live keep the chapter details they were signed off with.',
      warnings: [],
      undo: 'Run it again with the old values.',
      steps: [{ method: 'PUT', path: `${A}/books/${seg(book)}/chapters/${number}`, body, label: `Save chapter ${number}` }],
    };
  },
});

const importDraft = writeTool({
  name: 'import_topic_draft',
  title: 'Import a topic as a draft',
  description:
    'Imports a whole topic document as the topic’s draft (creating the topic the first time). Learners see nothing until it is signed off with publish_topic. If the topic already has a draft, use replace_topic_draft.',
  capability: 'content.write',
  tier: 'draft',
  input: z.object({ document: Document }),
  async prepare({ api }, { document }): Promise<PreparedChange> {
    const s = await validated(api, document);
    const existing = (await listTopics(api)).find((t) => t.slug === s.slug);
    if (existing?.draft)
      throw new ToolRefusal('MCP_DRAFT_EXISTS', `${s.slug} already has draft v${existing.draft.version}. Use replace_topic_draft to replace it, or discard it first.`);
    return {
      headline: `Import ${s.slug} as a draft`,
      facts: [{ label: 'Topic', value: s.slug }, ...draftFacts(s)],
      impact: existing ? `A new draft beside the live version; learners keep seeing ${STATE_WORDS[existing.learnerState].toLowerCase()}.` : 'A new topic, as a draft. Learners see nothing yet.',
      warnings: [],
      undo: 'discard_topic_draft removes the draft.',
      steps: [{ method: 'POST', path: `${A}/import`, body: document, label: `Import ${s.slug}` }],
      after: { tool: 'get_topic_draft', args: { slug: s.slug } },
    };
  },
});

const replaceDraft = writeTool({
  name: 'replace_topic_draft',
  title: 'Replace a topic’s draft',
  description: 'Replaces a topic’s existing draft with a corrected document. Learners see nothing until it is signed off. The new draft has a new content hash.',
  capability: 'content.write',
  tier: 'draft',
  input: z.object({ slug: Slug, document: Document }),
  async prepare({ api }, { slug, document }): Promise<PreparedChange> {
    const s = await validated(api, document);
    if (s.slug !== slug) throw new ToolRefusal('MCP_SLUG_MISMATCH', `The document is for "${s.slug}", not "${slug}".`);
    const was = await getDraft(api, slug);
    return {
      headline: `Replace the draft of ${slug}`,
      facts: [
        { label: 'Content hash', value: s.contentHash, before: was.draft.contentHash },
        { label: 'Contents', value: `${s.blocks} blocks · ${s.questions} questions · ${s.cards} cards` },
        { label: 'Against live', value: changeLine(s.changes) },
      ],
      impact: 'The draft changes; learners see nothing new. Any review of the old hash no longer applies.',
      warnings: s.contentHash === was.draft.contentHash ? ['This is the same document as the current draft.'] : [],
      undo: 'Replace it again with the earlier document.',
      steps: [{ method: 'PUT', path: `${A}/topics/${seg(slug)}/draft`, body: document, label: `Replace the draft of ${slug}` }],
      after: { tool: 'get_topic_draft', args: { slug } },
    };
  },
});

const discardDraft = writeTool({
  name: 'discard_topic_draft',
  title: 'Discard a topic’s draft',
  description: 'Discards a topic’s draft (kept in the history as discarded). The live version, if any, is untouched.',
  capability: 'content.write',
  tier: 'draft',
  input: z.object({ slug: Slug }),
  async prepare({ api }, { slug }): Promise<PreparedChange> {
    const d = await getDraft(api, slug);
    return {
      headline: `Discard draft v${d.draft.version} of ${d.topic.title}`,
      facts: [
        { label: 'Content hash', value: d.draft.contentHash },
        { label: 'Learners see', value: STATE_WORDS[d.topic.learnerState] },
      ],
      impact: 'The draft goes; learners see no change.',
      warnings: [],
      undo: 'Import the document again.',
      steps: [{ method: 'DELETE', path: `${A}/topics/${seg(slug)}/draft`, label: `Discard the draft of ${slug}` }],
    };
  },
});

const publish = writeTool({
  name: 'publish_topic',
  title: 'Sign off and publish a topic',
  description:
    'The reviewing doctor’s sign-off: publishes the topic’s current draft so learners get it, with the connected admin named on the trust line. Pass the contentHash you reviewed (from get_topic_draft) and a short review note. If the draft drops blocks the live version had, list exactly those ids in acceptRemovedBlockIds.',
  capability: 'content.write',
  tier: 'live',
  input: z.object({
    slug: Slug,
    note: z.string().trim().min(1).max(2000),
    contentHash: z.string().regex(/^[0-9a-f]{64}$/).optional(),
    acceptRemovedBlockIds: z.array(z.string()).max(300).optional(),
  }),
  async prepare({ api }, input): Promise<PreparedChange> {
    const [d, me] = await Promise.all([getDraft(api, input.slug), callJson<Me>(api, { method: 'GET', path: '/v1/me' })]);
    const held = await heldMedia(api, d.draft.document.blocks);
    if (input.contentHash && input.contentHash !== d.draft.contentHash)
      throw new ToolRefusal('MCP_HASH_CHANGED', `The draft changed since that review: its hash is now ${d.draft.contentHash}. Review the current draft first.`);
    const media = mediaNotLiveYet(d.draft.document.blocks, held);
    if (media.length)
      throw new ToolRefusal('MCP_MEDIA_NOT_READY', `This draft cannot be signed off yet: ${media.map((m) => m.message).join('; ')}.`);
    const taken = d.concepts?.taken ?? [];
    if (taken.length)
      throw new ToolRefusal('MCP_CONCEPT_TAKEN', `This draft teaches concepts another live note already teaches: ${taken.map((t) => `"${t.slug}" (${t.title})`).join(', ')}. A concept has one home note: take the declaration out of one of them.`);
    if (!me.publicName) throw new ToolRefusal('MCP_NO_REVIEWER_NAME', 'The trust line names you, and your account has no name yet. Set your name in the SkillRx app first.');
    const removed = d.changes.removed;
    const accepted = [...(input.acceptRemovedBlockIds ?? [])].sort();
    if (removed.length && JSON.stringify(accepted) !== JSON.stringify([...removed].sort()))
      throw new ToolRefusal('MCP_REMOVED_BLOCKS', `This draft removes ${removed.length} block(s) learners may have marks on: ${removed.join(', ')}. Confirm by passing exactly these ids in acceptRemovedBlockIds.`);
    const body = { contentHash: d.draft.contentHash, note: input.note, ...(removed.length ? { acceptRemovedBlockIds: removed } : {}) };
    return {
      headline: `Sign off and publish ${d.topic.title} v${d.draft.version}`,
      facts: [
        { label: 'Trust line will read', value: `Reviewed by ${me.publicName}` },
        { label: 'Content hash', value: d.draft.contentHash },
        { label: 'Version', value: `v${d.draft.version}`, before: d.topic.live ? `v${d.topic.live.version} (live now)` : undefined },
        { label: 'Review note', value: input.note },
        { label: 'Against live', value: changeLine(d.changes) },
        ...conceptFacts(d.concepts ? { ...d.concepts, noLongerDeclared: [] } : undefined),
      ],
      impact: 'Learners will see this: it becomes the live note for every doctor, at once.',
      warnings: [...(removed.length ? [`${removed.length} block(s) are removed; learners’ marks on them are orphaned.`] : []), ...conceptWarnings(d.concepts)],
      undo: 'Withdraw it (learners then see nothing), or sign off a corrected version.',
      steps: [{ method: 'POST', path: `${A}/topics/${seg(input.slug)}/publish`, body, label: `Publish ${input.slug} v${d.draft.version}` }],
      after: { tool: 'get_topic_live', args: { slug: input.slug } },
    };
  },
});

const withdraw = writeTool({
  name: 'withdraw_topic',
  title: 'Withdraw a topic from learners',
  description: 'Takes a live topic away from every learner at once, with a reason. Learners lose access until a new version is signed off. Cannot be undone: the admin confirms with a code only the card shows.',
  capability: 'content.write',
  tier: 'irreversible',
  input: z.object({ slug: Slug, reason: z.string().trim().min(3).max(2000) }),
  async prepare({ api }, { slug, reason }): Promise<PreparedChange> {
    let t: AdminTopicDetail;
    try {
      t = await callJson<AdminTopicDetail>(api, { method: 'GET', path: `${A}/topics/${seg(slug)}` });
    } catch (e) {
      if (e instanceof ApiCallError && e.status === 404) throw new ToolRefusal('MCP_NO_TOPIC', `There is no topic "${slug}".`);
      throw e;
    }
    if (t.topic.learnerState !== 'live') throw new ToolRefusal('MCP_NOT_LIVE', `${t.topic.title} is not live (${STATE_WORDS[t.topic.learnerState]}), so there is nothing to withdraw.`);
    return {
      headline: `Withdraw ${t.topic.title} from learners`,
      facts: [
        { label: 'Live version', value: `v${t.topic.live!.version}, reviewed by ${t.topic.live!.reviewedBy}` },
        { label: 'Reason', value: reason },
      ],
      impact: 'Learners lose access at once: the note disappears for every doctor, wherever they are in it.',
      warnings: ['This cannot be undone. Only a new sign-off brings the topic back.'],
      undo: null,
      steps: [{ method: 'POST', path: `${A}/topics/${seg(slug)}/withdraw`, body: { reason }, label: `Withdraw ${slug}` }],
      after: { tool: 'list_topics', args: { book: t.topic.book } },
    };
  },
});

export const CONTENT_WRITE_TOOLS: AdminTool[] = [upsertBook, upsertChapter, importDraft, replaceDraft, discardDraft, publish, withdraw];
