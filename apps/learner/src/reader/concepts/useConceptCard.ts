import { ApiCallError } from '@skillrx/api-client';
import type { ConceptStanding } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { useSession } from '../../session/context';
import type { NoteToastLine } from '../NoteToast';
import type { NoteToasts } from '../noteToasts';
import { CARD_COPY, saveFault, savedLine, undoFault } from './cardLines';
import { makeSlotOwner, makeTurns, type SayInSlot } from './cardSlot';

export type { SayInSlot } from './cardSlot';

const codeOf = (e: unknown): string => (e instanceof ApiCallError ? e.code : 'BAD_RESPONSE');
/** The web: the button pressed turns to "In your cards", so the keyboard goes on to the line's Undo. */
const KEYS_TO_LINE = Platform.OS === 'web';

/**
 * Save as card from a concept's peek (plan v2, section C, rules 7 and 10; board LinkStates): `POST /v1/cards/concepts/:slug`
 * makes her card, the button reads "In your cards ✓" and a line says "Card added. First review tomorrow." with Undo
 * (`DELETE /v1/cards/:id`). A card she has started on stays: its Undo offers "Set aside" instead. Each line belongs to
 * its concept: it stands in that concept's peek while it is open (the peek is over everything), and anywhere else it
 * goes to the reader's slot over the foot of the note, Undo and all. One toast at a time: a line in the peek takes the
 * reader's slot from whoever had it. Answers that come after a newer request for the same concept are dropped.
 */
export function useConceptCard({ openSlug, say, toasts }: { openSlug: string | null; say: SayInSlot; toasts: NoteToasts }) {
  const { client } = useSession();
  /** Cards made or undone in this note's visit, by slug: the card's id, or null once undone. The server's word otherwise. */
  const [made, setMade] = useState<ReadonlyMap<string, string | null>>(new Map());
  const [busy, setBusy] = useState<ReadonlySet<string>>(new Set());
  /** Concepts found at save to have no home now: their peek's buttons give way to a line. */
  const [gone, setGone] = useState<ReadonlySet<string>>(new Set());
  const [line, setLine] = useState<{ slug: string; line: NoteToastLine } | null>(null);
  const open = useRef(openSlug);
  open.current = openSlug;
  const turn = useMemo(makeTurns, []);
  const slot = useMemo(() => makeSlotOwner(say), [say]);
  // Another toast took the reader's slot: the peek's line goes, unless it waits for her (a fault with its action).
  const yieldPeek = useCallback(() => setLine((l) => (l?.line.stays ? l : null)), []);
  const show = useCallback(
    (slug: string, l: NoteToastLine | null) => {
      if (!l) {
        setLine((was) => (was?.slug === slug ? null : was));
        return slot.put(null);
      }
      if (open.current !== slug) return slot.put(l);
      slot.put(null);
      toasts.take(yieldPeek);
      setLine({ slug, line: l });
    },
    [slot, toasts, yieldPeek],
  );
  // Her line's peek closed, or another concept's opened: the line goes on in the reader's slot.
  useEffect(() => {
    if (!line || line.slug === openSlug) return;
    setLine(null);
    slot.put(line.line);
  }, [openSlug, line, slot]);
  const mark = useCallback((slug: string, id: string | null) => setMade((m) => new Map(m).set(slug, id)), []);
  const hold = useCallback((slug: string, on: boolean) => setBusy((b) => (b.has(slug) === on ? b : on ? new Set(b).add(slug) : new Set([...b].filter((x) => x !== slug)))), []);
  const busyNow = useRef(busy);
  busyNow.current = busy;

  const aside = useCallback(
    (slug: string, id: string) => {
      const latest = turn(slug);
      show(slug, null);
      client.recall.suspendCard({ id }).then(
        () => latest() && show(slug, { kind: 'toast', text: CARD_COPY.aside }),
        () => latest() && show(slug, { kind: 'amber', text: CARD_COPY.asideFailed, action: { label: 'Try again', onPress: () => aside(slug, id) }, stays: true }),
      );
    },
    [client, show, turn],
  );
  const undo = useCallback(
    (slug: string, id: string, keys: boolean) => {
      const latest = turn(slug);
      show(slug, null);
      mark(slug, null);
      hold(slug, true);
      client.concepts
        .undoCard({ id })
        .catch((e: unknown) => {
          const fault = undoFault(codeOf(e));
          if (!fault || !latest()) return;
          mark(slug, id);
          const action = fault.next === 'aside' ? { label: 'Set aside', onPress: () => aside(slug, id) } : { label: 'Try again', onPress: (k: boolean) => undo(slug, id, k) };
          show(slug, { kind: 'amber', text: fault.text, action, stays: true, keys });
        })
        .finally(() => latest() && hold(slug, false));
    },
    [client, show, mark, hold, aside, turn],
  );
  const save = useCallback(
    (slug: string) => {
      // A second tap, or a tap while its Undo is still going: the one request stands.
      if (busyNow.current.has(slug)) return;
      const latest = turn(slug);
      show(slug, null);
      hold(slug, true);
      client.concepts
        .saveCard({ slug })
        .then(
          ({ cardId, created }) => {
            if (!latest()) return;
            mark(slug, cardId);
            show(slug, savedLine(created, (keys) => undo(slug, cardId, keys), KEYS_TO_LINE));
          },
          (e: unknown) => {
            if (!latest()) return;
            const fault = saveFault(codeOf(e));
            if (!fault) return setGone((g) => new Set(g).add(slug));
            show(slug, { kind: 'amber', text: fault.text, action: { label: 'Try again', onPress: () => save(slug) }, stays: true });
          },
        )
        .finally(() => latest() && hold(slug, false));
    },
    [client, show, mark, hold, undo, turn],
  );

  /** Her card for this concept: made or undone here, else as the server has it. */
  const carded = useCallback((s: ConceptStanding) => (made.has(s.slug) ? made.get(s.slug) !== null : s.carded), [made]);
  return {
    carded,
    save,
    busy,
    gone,
    /** The line for the concept whose peek is open, if any. */
    line: line && line.slug === openSlug ? line.line : null,
    done: useCallback(() => setLine(null), []),
    /** She is leaving for another note: a line still in the peek goes with the peek, not under the next note. */
    drop: useCallback(() => setLine(null), []),
  };
}
