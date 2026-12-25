import type { TopicDocument } from '@skillrx/contracts';

/** A run of a note's first words; `key`: the note sets it in bold. */
export interface LeadRun {
  text: string;
  key: boolean;
}

/** About what a page has room for: whole sentences up to here, and never past the second number. */
export const LEAD = { full: 200, most: 280 } as const;

/** Where the sentences of `text` end (the index after the mark). A point inside a number or before a small letter ends none. */
const ends = (text: string): number[] => [...text.matchAll(/[.?!](?=\s+["“(]?[A-Z0-9]|\s*$)/g)].map((m) => m.index + 1);

/**
 * A note's first words, for the page that lies open on Today (ADR-0045): the first text block `segment` sees, as whole
 * sentences, with its bold runs. It goes on to a second sentence for the first bold words when there is room; a
 * sentence too long for the page is cut at a word. Empty when the note opens with no words.
 */
export function leadOf(doc: Pick<TopicDocument, 'blocks'>, segment: string | null): LeadRun[] {
  const first = doc.blocks.find((b) => b.type === 'text' && (!segment || !b.segments || (b.segments as readonly string[]).includes(segment)));
  if (!first || first.type !== 'text') return [];
  const runs: LeadRun[] = typeof first.content === 'string' ? [{ text: first.content, key: false }] : first.content.map((s) => ({ text: s.text, key: !!s.bold }));
  const text = runs.map((r) => r.text).join('');
  const stops = ends(text);
  const bold = runs.findIndex((r) => r.key);
  const boldAt = bold < 0 ? 0 : runs.slice(0, bold + 1).reduce((n, r) => n + r.text.length, 0);
  const fits = stops.filter((e) => e <= LEAD.full);
  const reaches = stops.find((e) => e >= boldAt && e <= LEAD.most);
  const end = Math.max(fits.at(-1) ?? 0, reaches ?? 0);
  if (end) return cut(runs, end);
  if (text.length <= LEAD.most) return cut(runs, text.length);
  const space = text.lastIndexOf(' ', LEAD.full);
  const short = cut(runs, space > 0 ? space : LEAD.full);
  const last = short.at(-1)!;
  return [...short.slice(0, -1), { ...last, text: `${last.text.replace(/[\s,;:]+$/, '')}…` }];
}

/** The runs up to `end`, those of one kind joined. */
function cut(runs: readonly LeadRun[], end: number): LeadRun[] {
  const out: LeadRun[] = [];
  let at = 0;
  for (const r of runs) {
    const text = r.text.slice(0, Math.max(0, end - at));
    at += r.text.length;
    if (!text) continue;
    const last = out.at(-1);
    if (last?.key === r.key) last.text += text;
    else out.push({ text, key: r.key });
  }
  return out;
}
