import { useSheetLayout } from '@skillrx/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { useOnline } from '../../network/useOnline';
import type { ConceptLinks } from './ConceptLinks';
import type { TopicLearningState, TopicRead } from '@skillrx/contracts';
import { ConceptPeekBody } from './ConceptPeekBody';
import { ConceptPeekFloat } from './ConceptPeekFloat';
import { ConceptPeekSheet } from './ConceptPeekSheet';
import { linkLook, NEW_STANDING, secondButton } from './peek';
import { ReturnPill } from './ReturnPill';
import type { TermRect } from './termRect';

/**
 * The peek is gone before anything moves: iOS drops a screen pushed while a modal is still going, and the web hands
 * the keyboard back to the term as the modal's fade ends, which would scroll the note back to it.
 */
const MODAL_GONE_MS = Platform.OS === 'ios' ? 400 : Platform.OS === 'web' ? 360 : 0;
/** The way back holds this many places (plan v2, section B: one return stack, up to 5 deep). */
export const BACK_DEPTH = 5;
/** How long `lit` names the place a link opened (the wash holds, then fades: `LitWash`). */
const LIT_MS = 2000;
/** A phone's term lower than this is moved up to `TERM_AT` (board LinkPeekPhone: the term above the sheet). */
const SHEET_CLEAR = 240;
const TERM_AT = 170;

interface Input {
  /** The note read and her state in it: the concepts arrive on them (R1-20a, R1-20b); absent, the note has no links. */
  topic: TopicRead;
  state: TopicLearningState;
  /** The note's place: `current` (the block at the top of the screen) is where "Back to where you were" returns. */
  pos: { current: string | null; scrollTo: (id: string) => void; scrollBy: (dy: number) => void };
  openPlans: () => void;
}

/**
 * Concept links in one note (R1-20; boards LinkPeek*, LinkOpened*, LinkBack*, LinkStates). Gives the note's text what it
 * needs to draw its links (`links`), the peek over it (`overlay`: a sheet on a phone, a card hung from the term on
 * tablet and web) and the way back (`pill`). "Open in note" opens the home note at its block, which is tinted for a
 * moment, and that note's pill names this one; Back there returns here, where she was. "Go to section" stays in this
 * note and its pill reads "Back to where you were". The way back holds up to five places.
 */
export function useConceptPeek({ topic, state, pos, openPlans }: Input): { links: ConceptLinks; overlay: ReactNode; pill: ReactNode } {
  const { current, scrollTo, scrollBy } = pos;
  const params = useLocalSearchParams<{ at?: string; from?: string; depth?: string }>();
  const phone = useSheetLayout().kind === 'sheet';
  const online = useOnline();
  const peeks = useMemo(() => new Map((topic.concepts ?? []).map((p) => [p.slug, p] as const)), [topic.concepts]);
  const standing = useMemo(() => new Map((state.concepts ?? []).map((s) => [s.slug, s] as const)), [state.concepts]);
  const [open, setOpen] = useState<{ slug: string; at: TermRect | null } | null>(null);
  // This note opened from a link in another: its name is the way back, until she lets it go.
  const from = typeof params.from === 'string' && params.from ? params.from : null;
  const depth = Number(params.depth ?? 0) || 0;
  // (A page loaded afresh at such an address has nowhere to go back to: no pill.)
  const [fromShown, setFromShown] = useState(() => from !== null && router.canGoBack());
  const [here, setHere] = useState<string[]>([]);
  const [lit, setLit] = useState<string | null>(from && typeof params.at === 'string' ? params.at : null);
  useEffect(() => {
    if (!lit) return;
    const off = setTimeout(() => setLit(null), LIT_MS);
    return () => clearTimeout(off);
  }, [lit]);

  const look = useCallback((slug: string) => (peeks.has(slug) ? linkLook(standing.get(slug)) : null), [peeks, standing]);
  // On a phone the sheet rises over the lower half: a term down there is first moved up, to stay in sight above it.
  const openPeek = useCallback(
    (slug: string, at: TermRect | null) => {
      if (phone && at && at.y > SHEET_CLEAR) scrollBy(at.y - TERM_AT);
      setOpen({ slug, at });
    },
    [phone, scrollBy],
  );
  const close = useCallback(() => setOpen(null), []);
  const links = useMemo<ConceptLinks>(() => ({ look, open: openPeek, openSlug: open?.slug ?? null, lit }), [look, openPeek, open, lit]);

  const peek = open ? peeks.get(open.slug) : undefined;
  const mine = peek ? (standing.get(peek.slug) ?? NEW_STANDING(peek.slug)) : null;
  const button = peek && mine ? secondButton(peek, mine, online) : null;
  const second = useCallback(() => {
    if (!peek) return;
    setOpen(null);
    if (peek.here) {
      // In this note: where she is goes on the way back, and the section it teaches in is brought up, tinted.
      if (current) setHere((h) => [...h, current].slice(-BACK_DEPTH));
      setTimeout(() => {
        scrollTo(peek.home.block);
        setLit(peek.home.block);
      }, MODAL_GONE_MS);
      return;
    }
    // Another note, over this one: Back there comes back here, as it was. Past five deep the newest place takes the last one's.
    const params = { slug: peek.home.topic, at: peek.home.block, from: topic.topic.title, depth: String(Math.min(depth + 1, BACK_DEPTH)) };
    setTimeout(() => (depth >= BACK_DEPTH ? router.replace({ pathname: '/topic/[slug]', params: { ...params, from: from ?? topic.topic.title } }) : router.push({ pathname: '/topic/[slug]', params })), MODAL_GONE_MS);
  }, [peek, current, scrollTo, topic.topic.title, depth, from]);
  const plans = useCallback(() => {
    setOpen(null);
    setTimeout(openPlans, MODAL_GONE_MS);
  }, [openPlans]);

  const body = peek && mine && button ? <ConceptPeekBody peek={peek} standing={mine} button={button} wide={!phone} actions={{ onClose: close, onSecond: second, onPlans: plans }} /> : null;
  const overlay = phone ? (
    <ConceptPeekSheet open={!!body} onClose={close}>{body}</ConceptPeekSheet>
  ) : (
    <ConceptPeekFloat open={!!body} at={open?.at ?? null} onClose={close}>{body}</ConceptPeekFloat>
  );
  const back = here[here.length - 1];
  const pill = back ? (
    <ReturnPill label="Back to where you were" onBack={() => (setHere((h) => h.slice(0, -1)), scrollTo(back))} onDismiss={() => setHere([])} />
  ) : from && fromShown ? (
    <ReturnPill label={from} onBack={() => router.back()} onDismiss={() => setFromShown(false)} />
  ) : null;
  return { links, overlay, pill };
}
