import { router, useLocalSearchParams } from 'expo-router';

/** The way back holds this many places (plan v2, section B: one return stack, up to 5 deep). */
export const BACK_DEPTH = 5;

/** Where she is: this note's title (the next note's pill names it), how deep the way back already is, and where this note was opened from. */
export interface Here {
  title: string;
  depth: number;
  from: string | null;
}

/**
 * Another note opened at one of its places, over this one: Back there comes back here, as it was. Past five deep the
 * newest place takes the last one's (the pill then names the note the way back started from).
 */
export function openNoteAt(place: { topic: string; block: string }, here: Here): void {
  const next = { slug: place.topic, at: place.block, from: here.title, depth: String(Math.min(here.depth + 1, BACK_DEPTH)) };
  if (here.depth >= BACK_DEPTH) router.replace({ pathname: '/topic/[slug]', params: { ...next, from: here.from ?? here.title } });
  else router.push({ pathname: '/topic/[slug]', params: next });
}

/** This note as a place to come back to: its title, and how deep the way back already is (the route's `from`, `depth`). */
export function useHere(title: string): Here {
  const p = useLocalSearchParams<{ from?: string; depth?: string }>();
  return { title, depth: Number(p.depth ?? 0) || 0, from: typeof p.from === 'string' && p.from ? p.from : null };
}
