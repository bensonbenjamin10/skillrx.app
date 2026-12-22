/**
 * How much of a note is still ahead, worked out ONE way (ADR-0035 §6): the reader's bar and the Library's rows show the
 * same minutes for the same place. The share is weighted by the sections' own minutes when every section carries them,
 * else it is the blocks still ahead. Pure; the caller passes only the blocks this doctor sees.
 */
export interface TimedSection {
  minutes: number | null;
  /** Index, among the blocks the doctor sees, where the section starts. */
  start: number;
}

/** A section's printed name without its number ("3 · How a vegetation forms"). */
export const sectionName = (text: string): string => text.replace(/^\d+\s*·\s*/, '');

/** How much of each section is behind a place, 0 to 1. A place at a section's last block has read it. */
export function sectionsRead(sections: readonly TimedSection[], blockIndex: number, blockCount: number): number[] {
  return sections.map((s, i) => {
    const end = sections[i + 1]?.start ?? blockCount;
    if (blockIndex >= end) return 1;
    if (blockIndex < s.start) return 0;
    return end > s.start + 1 ? Math.min(1, (blockIndex - s.start) / (end - 1 - s.start)) : 1;
  });
}

/** The share of the note still ahead of a place, 0 to 1. It only goes down as the place moves on. */
export function shareAhead(sections: readonly TimedSection[], blockIndex: number, blockCount: number): number {
  const all = sections.reduce((n, s) => n + (s.minutes ?? 0), 0);
  if (sections.length > 0 && sections.every((s) => s.minutes !== null) && all > 0) {
    const read = sectionsRead(sections, blockIndex, blockCount);
    return sections.reduce((n, s, i) => n + s.minutes! * (1 - read[i]!), 0) / all;
  }
  return 1 - (blockCount > 1 ? Math.min(1, blockIndex / (blockCount - 1)) : 0);
}

/** Minutes for a share of a note: never under one, never more than the note. */
export const minutesOf = (total: number, share: number): number => Math.max(1, Math.min(total, Math.round(total * share)));

/**
 * The note's minutes shared out over its sections, in whole minutes that add up to the note's own (`total`): the
 * largest remainders take what rounding leaves. Sections without minutes of their own share by their blocks.
 */
export function sectionMinutes(sections: readonly TimedSection[], blockCount: number, total: number): number[] {
  const timed = sections.every((s) => s.minutes !== null) && sections.some((s) => s.minutes! > 0);
  const weights = sections.map((s, i) => (timed ? s.minutes! : (sections[i + 1]?.start ?? blockCount) - s.start));
  const sum = weights.reduce((n, w) => n + w, 0);
  if (!sum) return sections.map(() => 0);
  const exact = weights.map((w) => (w * total) / sum);
  const out = exact.map(Math.floor);
  let left = total - out.reduce((n, m) => n + m, 0);
  for (const i of exact.map((_, k) => k).sort((a, b) => exact[b]! - out[b]! - (exact[a]! - out[a]!) || a - b)) {
    if (left-- <= 0) break;
    out[i]! += 1;
  }
  return out;
}
