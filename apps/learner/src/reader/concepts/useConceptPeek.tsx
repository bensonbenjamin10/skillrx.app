import type { TopicLearningState, TopicRead } from '@skillrx/contracts';
import { useSheetLayout } from '@skillrx/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from 'react';
import { BackHandler, Platform } from 'react-native';
import { useOnline } from '../../network/useOnline';
import { sectionIndexAt, type Section } from '../model';
import { NoteToast } from '../NoteToast';
import type { SelectionStore } from '../rx/selectionStore';
import type { ConceptLinks } from './ConceptLinks';
import { AlsoIn } from './AlsoIn';
import { alsoGroups, type AlsoChip } from './alsoIn';
import { ConceptPeekBody } from './ConceptPeekBody';
import { ConceptPeekFloat } from './ConceptPeekFloat';
import { ConceptPeekSheet } from './ConceptPeekSheet';
import { focusBlock, focusQuietly } from './focusPlace';
import { linkLook, NEW_STANDING, secondButton } from './peek';
import { ReturnPill } from './ReturnPill';
import type { TermRect } from './termRect';
import type { NoteToasts } from '../noteToasts';
import { useConceptCard, type SayInSlot } from './useConceptCard';
import { useConceptPlaces } from './useConceptPlaces';
import { BACK_DEPTH, openNoteAt } from './wayTo';

/**
 * The peek is gone before anything moves: iOS drops a screen pushed while a modal is still going (its sheet says when,
 * `onDismiss`; the time is the fallback), and the web hands the keyboard back to the term as the modal's fade ends,
 * which would scroll the note back to it.
 */
const MODAL_GONE_MS = Platform.OS === 'ios' ? 450 : Platform.OS === 'web' ? 360 : 0;
/** How long `lit` names the place a link opened (the wash holds, then fades: `LitWash`). */
const LIT_MS = 2000;
/** A phone's term lower than this share of the note's view would sit under the sheet: it is moved up under the bar. */
const SHEET_FROM = 0.4;
/** About how tall the sheet stands with a full definition: on a short phone it covers more than that share. */
const SHEET_TALL = 440;
/** And with "Also in" under it (two rows of chips in each group), which only comes when she is online. */
const SHEET_TALL_ALSO = 600;
/** Where that term then sits: this far under the top of the note's view. */
const UNDER_BAR = 16;
/** Save as card's line in the peek stands this far under what is above it (the body's own gap). */
const TOAST_GAP = { marginTop: 12 };

interface Measurable {
  measureInWindow?: (cb: (x: number, y: number, width: number, height: number) => void) => void;
}

interface Input {
  /** The note read and her state in it: the concepts arrive on them (R1-20a, R1-20b); absent, the note has no links. */
  topic: TopicRead;
  state: TopicLearningState;
  /** The note's place: `current` (the block on the reading line), its scroll and the moves. */
  pos: { current: string | null; scrollRef: RefObject<unknown>; scrollTo: (id: string) => void; scrollBy: (dy: number) => void; scrollY: () => number };
  /** The meter in the reader: what is drawn today (`readable`, an index of `ids`), and the plans. */
  meter: { readable: number | null; openPlans: () => void };
  ids: readonly string[];
  /** The note's sections: "Also in this note" names the others, never the one she is reading. */
  sections: readonly Section[];
  /** The doctor's selection: while its pill is up the way back gives it the slot (one pill at a time). */
  selection: { store: SelectionStore };
  /** The reader's slot over the foot of the note: a Save as card line still up when the peek closes goes on there. */
  say: SayInSlot;
  /** One toast at a time in the reader: a Save as card line in the peek takes the slot from whoever had it. */
  toasts: NoteToasts;
}

/** A place on the way back within this note: the scroll she was at, and her block if the note has since moved. */
interface Place {
  y: number;
  block: string | null;
  /** The web: the term it was opened from, focused again on the way back (keys stay where her eyes are). */
  term: unknown;
}

/**
 * Concept links in one note (R1-20; boards LinkPeek*, LinkOpened*, LinkBack*, LinkStates). Gives the note's text what it
 * needs to draw its links (`links`), the peek over it (`overlay`: a sheet on a phone, a card hung from the term on
 * tablet and web) and the way back (`pill`). "Open in note" opens the home note at its block, which is tinted for a
 * moment, and that note's pill names this one; Back there returns here, where she was. "Go to section" stays in this
 * note and its pill reads "Back to where you were" (Android's Back does the same). The way back holds up to five places.
 */
export function useConceptPeek({ topic, state, pos, meter, ids, sections, selection, say, toasts }: Input): { links: ConceptLinks; overlay: ReactNode; pill: ReactNode } {
  const { current, scrollRef, scrollTo, scrollBy, scrollY } = pos;
  const params = useLocalSearchParams<{ at?: string; from?: string; depth?: string }>();
  const phone = useSheetLayout().kind === 'sheet';
  const online = useOnline();
  const selecting = useSyncExternalStore(selection.store.subscribe, () => selection.store.get() !== null, () => false);
  const peeks = useMemo(() => new Map((topic.concepts ?? []).map((p) => [p.slug, p] as const)), [topic.concepts]);
  const standing = useMemo(() => new Map((state.concepts ?? []).map((s) => [s.slug, s] as const)), [state.concepts]);
  const [open, setOpen] = useState<{ slug: string; at: TermRect | null; key: string; block: string | null } | null>(null);
  // "+2" under "Also in" was tapped: every note is shown, until the next peek.
  const [all, setAll] = useState(false);
  // The web: the term she opened, and the place it was opened from, for the keys after the way back.
  const term = useRef<unknown>(null);
  // The note's pane in the window, measured as a peek opens: a docked card centres on it and the term moves up under its bar.
  const [pane, setPane] = useState<{ x: number; y: number; width: number } | null>(null);
  // A phone: the room under the term for the sheet.
  const [sheetRoom, setSheetRoom] = useState<number | undefined>(undefined);
  // The peek last opened, kept while it closes: the sheet or card goes out with its words in it.
  const [last, setLast] = useState(open);
  if (open && open !== last) setLast(open);
  // This note opened from a link in another: its name is the way back, until she lets it go. A page loaded afresh at
  // such an address has nowhere to go back to: no pill, and no tint.
  const from = typeof params.from === 'string' && params.from ? params.from : null;
  const depth = Number(params.depth ?? 0) || 0;
  const [fromShown, setFromShown] = useState(() => from !== null && router.canGoBack());
  const [here, setHere] = useState<Place[]>([]);
  const [lit, setLit] = useState<string | null>(fromShown && typeof params.at === 'string' ? params.at : null);
  useEffect(() => {
    if (!lit) return;
    const off = setTimeout(() => setLit(null), LIT_MS);
    return () => clearTimeout(off);
  }, [lit]);
  // What waits for the peek to be gone; dropped if the note goes first.
  const after = useRef<ReturnType<typeof setTimeout> | null>(null);
  const later = useCallback((go: () => void) => {
    if (after.current) clearTimeout(after.current);
    after.current = setTimeout(() => {
      after.current = null;
      go();
    }, MODAL_GONE_MS);
  }, []);
  useEffect(() => () => void (after.current && clearTimeout(after.current)), []);

  // Where she was when she tapped the term, before a phone's note moved it up for the sheet.
  const tappedAt = useRef<Place>({ y: 0, block: null, term: null });
  const look = useCallback((slug: string) => (peeks.has(slug) ? linkLook(standing.get(slug)) : null), [peeks, standing]);
  const openPeek = useCallback(
    (slug: string, at: TermRect | null, key: string, el?: unknown, block?: string | null) => {
      term.current = el ?? null;
      tappedAt.current = { y: scrollY(), block: current, term: term.current };
      setOpen({ slug, at, key, block: block ?? null });
      setAll(false);
      // On a phone the sheet rises over the lower part of the note: a term there is moved up under the bar first.
      const view = scrollRef.current as Measurable | null;
      view?.measureInWindow?.((x, top, width, height) => {
        setPane({ x, y: top, width });
        if (!phone || !at) return;
        const clear = Math.min(top + height * SHEET_FROM, top + height - (online ? SHEET_TALL_ALSO : SHEET_TALL) - at.height - UNDER_BAR);
        const moved = at.y > clear;
        if (moved) scrollBy(at.y - top - UNDER_BAR);
        // The sheet stops short of the term, wherever it now is: what does not fit scrolls inside it.
        setSheetRoom(top + height - ((moved ? top + UNDER_BAR : at.y) + at.height + UNDER_BAR));
      });
    },
    [phone, scrollBy, scrollY, scrollRef, current, online],
  );
  const close = useCallback(() => setOpen(null), []);
  // A wide card with no room beside its term docks at the foot of the note: the term goes up under the bar, in sight.
  const dock = useCallback(() => {
    const at = open?.at;
    if (at && pane) scrollBy(at.y - pane.y - UNDER_BAR);
  }, [open, pane, scrollBy]);
  const links = useMemo<ConceptLinks>(() => ({ look, open: openPeek, openKey: open?.key ?? null, lit }), [look, openPeek, open, lit]);

  const shown = open ?? last;
  const peek = shown ? peeks.get(shown.slug) : undefined;
  const card = useConceptCard({ openSlug: open?.slug ?? null, say, toasts });
  const { drop } = card;
  const had = peek ? (standing.get(peek.slug) ?? NEW_STANDING(peek.slug)) : null;
  const mine = had ? { ...had, carded: card.carded(had) } : null;
  // A section of this note past where today's free reading cut it is not drawn: it opens tomorrow.
  const pastCut = !!peek?.here && meter.readable !== null && !(ids.indexOf(peek.home.block) <= meter.readable && ids.includes(peek.home.block));
  const button = peek && mine ? secondButton(peek, mine, online, pastCut) : null;
  const { save: saveCard, busy, gone } = card;
  const saved = !!mine?.carded;
  const save = useMemo(() => (peek ? { saved, busy: busy.has(peek.slug), gone: gone.has(peek.slug), onPress: () => saveCard(peek.slug) } : undefined), [peek, saved, busy, gone, saveCard]);
  // In this note: where she was goes on the way back, and the block is brought up, tinted.
  const goHere = useCallback(
    (block: string) => {
      setOpen(null);
      const was = tappedAt.current;
      setHere((h) => [...h, was].slice(-BACK_DEPTH));
      later(() => {
        scrollTo(block);
        setLit(block);
        focusBlock(block);
      });
    },
    [later, scrollTo],
  );
  // Another note, over this one: Back there comes back here, as it was (`openNoteAt`). A Save as card line still up goes
  // with the peek: under the next note it could not be seen.
  const goThere = useCallback(
    (place: { topic: string; block: string }) => {
      setOpen(null);
      drop();
      const at = { title: topic.topic.title, depth, from };
      later(() => openNoteAt(place, at));
    },
    [drop, later, topic.topic.title, depth, from],
  );
  const second = useCallback(() => {
    if (!peek) return;
    if (peek.here) goHere(peek.home.block);
    else goThere(peek.home);
  }, [peek, goHere, goThere]);
  // "Also in": a chip goes as the second button does, to its section here or its note.
  const places = useConceptPlaces(shown?.slug ?? null, topic.topic.slug, online);
  const sectionOf = useCallback((block: string) => sectionIndexAt(sections, ids.indexOf(block)), [sections, ids]);
  // A section past today's free reading is not drawn: it has no chip.
  const drawn = useCallback((block: string) => ids.indexOf(block) >= 0 && (meter.readable === null || ids.indexOf(block) <= meter.readable), [ids, meter.readable]);
  // Another note is left out offline (it may not be on this device) and once today's free reading is used: it would
  // open on the limit, and the board says so before the tap, never after.
  const away = online && meter.readable === null;
  // Its home note is "Taught in", never repeated here (the server leaves it out; this holds if it ever did not).
  const others = places.kind === 'ready' ? places.places.otherNotes.filter((n) => n.topic !== peek?.home.topic) : [];
  const ready = places.kind === 'ready' ? { ...places.places, inThisNote: places.places.inThisNote.filter((p) => drawn(p.block)), otherNotes: away ? others : [], otherNotesTotal: away ? places.places.otherNotesTotal - (places.places.otherNotes.length - others.length) : 0 } : null;
  const groups = ready && shown ? alsoGroups(ready, shown.block, sectionOf, all) : null;
  const chip = useCallback((c: AlsoChip) => (c.place.topic ? goThere({ topic: c.place.topic, block: c.place.block }) : goHere(c.place.block)), [goHere, goThere]);
  const also = places.kind === 'none' || (groups && !groups.length) ? null : <AlsoIn groups={groups} onChip={chip} onMore={() => setAll(true)} />;
  const plans = useCallback(() => {
    setOpen(null);
    later(meter.openPlans);
  }, [later, meter.openPlans]);

  const goBack = useCallback(() => {
    const back = here[here.length - 1];
    if (!back) return false;
    setHere((h) => h.slice(0, -1));
    scrollBy(back.y - scrollY());
    focusQuietly(back.term);
    return true;
  }, [here, scrollBy, scrollY]);
  // The web's card: O takes its button and B saves the card (board LinkPeekWeb's key line), when each can be used.
  const usable = (button?.kind === 'go' || button?.kind === 'open') && !save?.gone;
  const onB = save && !save.saved && !save.busy && !save.gone ? save.onPress : null;
  useEffect(() => {
    if (Platform.OS !== 'web' || phone || !open || typeof window === 'undefined') return;
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'o' && usable) {
        e.preventDefault();
        second();
      } else if (k === 'b' && onB) {
        e.preventDefault();
        onB();
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [phone, open, usable, second, onB]);
  // Android's Back takes the same way back first (plan v2, B: one return stack).
  useEffect(() => {
    if (Platform.OS !== 'android' || here.length === 0) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', goBack);
    return () => sub.remove();
  }, [here.length, goBack]);

  const toast = <NoteToast line={card.line} onDone={card.done} style={TOAST_GAP} />;
  const body = peek && mine && button ? <ConceptPeekBody peek={peek} standing={mine} button={button} wide={!phone} keys={Platform.OS === 'web' && !phone} also={also} toast={toast} actions={{ onClose: close, onSecond: second, onPlans: plans, save }} /> : null;
  const overlay = phone ? (
    <ConceptPeekSheet open={!!open && !!body} maxHeight={sheetRoom} onClose={close}>{body}</ConceptPeekSheet>
  ) : (
    <ConceptPeekFloat open={!!open && !!body} at={shown?.at ?? null} label={peek ? `Concept: ${peek.name}` : 'Concept'} pane={pane} onDock={dock} onClose={close}>{body}</ConceptPeekFloat>
  );
  const pill = selecting ? null : here.length > 0 ? (
    <ReturnPill label="Back to where you were" onBack={goBack} onDismiss={() => setHere([])} />
  ) : from && fromShown ? (
    <ReturnPill label={from} onBack={() => router.back()} onDismiss={() => setFromShown(false)} />
  ) : null;
  return { links, overlay, pill };
}
