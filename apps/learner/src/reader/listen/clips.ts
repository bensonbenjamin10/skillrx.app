import type { ListenManifest, ListenVoice, OptionKey } from '@skillrx/contracts';

/**
 * The small recorded files Listen says between sections (R1-162): the fixed phrases (`phrases`: `fiveLeft`, `limit`,
 * `right`, `notCaught`, `sayLetter`, `noteEnd`, …) and a check's own file (`stem`, `confirm.<key>`, `wrong.<key>`).
 * Each is a path and a span in it. Missing (not recorded yet, or a failed question file): the app shows the line on
 * screen instead (server plan v2 H3). Pure.
 */
export interface ClipSpan {
  path: string;
  span: [number, number];
}

const spanOf = (clip: { path: string; segments: Record<string, [number, number]> } | undefined, name: string): ClipSpan | null => {
  const span = clip?.segments[name];
  return clip && span ? { path: clip.path, span: [span[0], span[1]] } : null;
};

/** A fixed phrase in the voice playing, or null. */
export function phraseClip(m: ListenManifest | null, voice: ListenVoice | null, name: string): ClipSpan | null {
  return m && voice ? spanOf(m.phrases[voice], name) : null;
}

/** A segment of a check's question file in the voice playing, or null (no file: the check is on screen only). */
export function checkClip(m: ListenManifest | null, voice: ListenVoice | null, questionId: string, name: string): ClipSpan | null {
  if (!m || !voice) return null;
  for (const s of m.sections)
    for (const c of s.cues) if (c.kind === 'check' && c.questionId === questionId && c.clip?.[voice]) return spanOf(c.clip[voice], name);
  return null;
}

/** The questions the voice asks in this note (its check cues), in order: "3 of 4 checks right" counts these. */
export function checkIds(m: ListenManifest | null): string[] {
  if (!m) return [];
  return [...new Set(m.sections.flatMap((s) => s.cues.flatMap((c) => (c.kind === 'check' ? [c.questionId] : []))))];
}

/** The number a doctor may say → the option's letter, from the check's cue (server plan v2 L1; review L6), or null. */
export function checkKeys(m: ListenManifest | null, questionId: string): Readonly<Record<string, OptionKey>> | null {
  for (const s of m?.sections ?? []) for (const c of s.cues) if (c.kind === 'check' && c.questionId === questionId) return c.keys;
  return null;
}
