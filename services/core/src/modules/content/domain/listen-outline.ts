import { type Depth, type ListenScript, variantAt } from './listen-script';

/**
 * What learning needs of a note's Listen script to keep a doctor's listen place (R1-25 P5): the doctor's variant of
 * each section, as section ids, titles and the ids of what is said in order (sentences and our lines, each with its
 * block), plus every question asked as a check in any variant. Pure; no audio, no recording state.
 */
export interface ListenOutline {
  version: number;
  sections: Array<{ id: string; title: string; said: Array<{ id: string; block: string }> }>;
  /** Questions the script asks aloud as checks, in any variant (a doctor's depth may change mid-note). */
  checks: string[];
}

export function listenOutline(version: number, script: Pick<ListenScript, 'sections'>, depth: Depth): ListenOutline {
  const checks = new Set<string>();
  for (const s of script.sections) for (const v of s.variants) for (const i of v.items) if (i.kind === 'check') checks.add(i.questionId);
  return {
    version,
    sections: script.sections.map((s) => ({
      id: s.id,
      title: s.title,
      said: variantAt(s, depth).items.flatMap((i) => (i.kind === 'sentence' || i.kind === 'line' ? [{ id: i.id, block: i.block }] : [])),
    })),
    checks: [...checks],
  };
}
