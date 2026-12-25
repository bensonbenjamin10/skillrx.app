import { type AdminUpdateSummary, type UpdateArticle, type UpdateCard, type UpdateDocument, updateMedia, updateMinutes, updatePlaces, type UpdateQuestion } from '@skillrx/contracts';
import { waiting } from './claims';
import { standingOf } from './reading';
import type { Correction, ReadableUpdate, StoredQuestion, StoredUpdate } from './model';

/** Stored updates as the wire shows them. A learner's copy never carries the claims or who wrote it. */
export const toCard = (d: UpdateDocument, publishedAt: Date, saved: boolean, correctedSinceRead = false): UpdateCard => ({
  slug: d.slug,
  kind: d.kind,
  india: d.india,
  title: d.title,
  summary: d.summary,
  source: { name: d.source.name, publishedOn: d.source.publishedOn },
  minutes: updateMinutes(d),
  hero: d.hero,
  media: updateMedia(d),
  publishedAt: publishedAt.toISOString(),
  saved,
  correctedSinceRead,
});

/** Whether it was put right after the version this doctor opened last. Never opened: there is nothing to unlearn. */
export const correctedSince = (u: ReadableUpdate, opened: number | undefined): boolean => opened !== undefined && u.live.corrections.some((c) => c.version > opened);

export interface ArticleParts {
  document: UpdateDocument;
  version: number;
  publishedAt: Date;
  checkedAt: Date;
  checkedBy: string;
  corrections: readonly Correction[];
  saved: boolean;
  /** Live notes' titles, by slug. */
  titles: ReadonlyMap<string, string>;
  questions: UpdateQuestion[];
  next: ReadableUpdate | null;
}

/** Each correction with those of its changes that still stand: words changed again since are never shown as what it says now. */
function correctionsShown(d: UpdateDocument, corrections: readonly Correction[]): UpdateArticle['corrections'] {
  if (!corrections.length) return [];
  const said = new Set(updatePlaces(d).map((p) => p.words));
  return corrections.map((c) => ({ at: c.at.toISOString(), note: c.note, changes: c.changes.filter((x) => (x.now ? said.has(x.now) : !said.has(x.was))) }));
}

export const toArticle = (p: ArticleParts): UpdateArticle => ({
  ...toCard(p.document, p.publishedAt, p.saved),
  version: p.version,
  change: p.document.change,
  source: p.document.source,
  checkedBy: p.checkedBy,
  checkedAt: p.checkedAt.toISOString(),
  corrected: p.corrections.length > 0,
  corrections: correctionsShown(p.document, p.corrections),
  film: p.document.film ? { ...p.document.film, voice: null } : null,
  blocks: p.document.blocks,
  notes: p.document.notes.flatMap((n) => (p.titles.has(n.slug) ? [{ ...n, title: p.titles.get(n.slug)! }] : [])),
  questions: p.questions,
  next: p.next ? { slug: p.next.live.document.slug, title: p.next.live.document.title, sourceName: p.next.live.document.source.name, publishedOn: p.next.live.document.source.publishedOn, minutes: updateMinutes(p.next.live.document) } : null,
});

export const toQuestion = (q: StoredQuestion, doctorId: string): UpdateQuestion => ({
  id: q.id,
  words: q.words,
  askedAt: q.askedAt.toISOString(),
  mine: q.doctorId === doctorId,
  answer: q.answer ? { words: q.answer.words, by: q.answer.by, at: q.answer.at.toISOString() } : null,
  closed: q.closed,
});

/** What the review page must list beside the update, because the page does not show it. */
export const unseenOf = (d: UpdateDocument, titles: ReadonlyMap<string, string>): Array<{ where: string; words: string }> => [
  ...[d.hero, ...d.blocks.flatMap((b) => (b.type === 'drawing' || b.type === 'animation' || b.type === 'film' ? [b.scene] : []))].map((s) => ({ where: 'Said for a drawing', words: s.alt })),
  ...(d.film ? [{ where: 'Said for the film', words: d.film.alt }, ...d.film.scenes.map((s, i) => ({ where: `The sentence on scene ${i + 1} of the film`, words: s.say }))] : []),
  ...d.blocks.flatMap((b) => (b.type === 'picture' ? [{ where: 'Said for a picture', words: b.alt }] : [])),
  ...d.notes.flatMap((n) => (titles.has(n.slug) ? [] : [{ where: `Under the note ${n.slug}, once it is live`, words: n.line }])),
];

export function toSummary(u: StoredUpdate, now: Date): AdminUpdateSummary {
  const d = (u.draft ?? u.live)!.document;
  const stands = u.draft ? standingOf(u.draft, now) : null;
  return {
    id: u.id,
    slug: u.slug,
    title: d.title,
    specialties: d.specialties,
    sourceName: d.source.name,
    publishedOn: d.source.publishedOn,
    origin: u.origin,
    draft: u.draft && stands ? { state: u.draft.sentBackFor ? 'sentBack' : 'ready', sentBackFor: u.draft.sentBackFor, ...waiting(stands.claims), secondReading: stands.reading, updatedAt: u.draft.at.toISOString() } : null,
    live: u.live ? { version: u.live.version, checkedBy: u.live.checkedBy, checkedAt: u.live.checkedAt.toISOString() } : null,
    withdrawn: u.withdrawn ? { reason: u.withdrawn.reason, at: u.withdrawn.at.toISOString() } : null,
  };
}

/** The update as passages Rx may answer from: its head, then each part under its heading. */
export function passagesOf(d: UpdateDocument): Array<{ key: string; section: string | null; text: string }> {
  const out: Array<{ section: string | null; text: string }> = [{ section: null, text: `${d.title}. ${d.summary} What changes: ${d.change}` }];
  let section: string | null = null;
  for (const b of d.blocks) {
    if (b.type === 'heading') section = b.text;
    else if (b.type === 'para') out.push({ section, text: b.text });
    else if (b.type === 'list') out.push({ section, text: b.items.join('. ') });
    else if (b.type === 'table') out.push({ section, text: b.rows.map((r) => `${r.label}: ${b.columns[0]}: ${r.cells[0]}. ${b.columns[1]}: ${r.cells[1]}.`).join('\n') });
    else if (b.type === 'animation' || b.type === 'film') out.push({ section, text: b.steps.map((s) => `${s.title}. ${s.line}`).join('\n') });
    else if (b.type === 'number') out.push({ section, text: `${b.value}${b.unit ? ` ${b.unit}` : ''}. ${b.line}` });
    else if (b.type === 'chart') out.push({ section, text: `${b.title} (${b.unit}). ${b.bars.map((x) => `${x.group ? `${x.group}, ` : ''}${x.label}: ${x.shown}`).join('. ')}` });
    else if (b.type === 'check') out.push({ section, text: `${b.question} ${b.options[b.right]}. ${b.why}` });
    else if (b.caption) out.push({ section, text: b.caption });
  }
  return out.map((p, i) => ({ key: `p${i + 1}`, ...p }));
}
