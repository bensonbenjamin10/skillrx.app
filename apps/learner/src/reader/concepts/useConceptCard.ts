import { ApiCallError } from '@skillrx/api-client';
import type { ConceptStanding } from '@skillrx/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from '../../session/context';
import type { NoteToastLine } from '../NoteToast';
import { CARD_COPY, saveFault, savedLine, undoFault } from './cardLines';

/** The reader's own slot over the foot of the note: a line put there stays its owner's until `onGone`. */
export type SayInSlot = (line: NoteToastLine | null, onGone?: () => void) => void;

const codeOf = (e: unknown): string => (e instanceof ApiCallError ? e.code : 'BAD_RESPONSE');

/**
 * Save as card from a concept's peek (plan v2, section C, rules 7 and 10; board LinkStates): `POST /v1/cards/concepts/:slug`
 * makes her card, the button reads "In your cards ✓" and a line says "Card added. First review tomorrow." with Undo
 * (`DELETE /v1/cards/:id`). A card she has started on stays: its Undo offers "Set aside" instead. The line stands in the
 * peek while it is open (the peek is over everything); when the peek closes with a line still up, the line moves to
 * the reader's slot over the foot of the note, so its Undo is still there.
 */
export function useConceptCard({ open, say }: { open: boolean; say: SayInSlot }) {
  const { client } = useSession();
  /** Cards made or undone in this note's visit, by slug: the card's id, or null once undone. The server's word otherwise. */
  const [made, setMade] = useState<ReadonlyMap<string, string | null>>(new Map());
  const [busy, setBusy] = useState<string | null>(null);
  const [line, setLine] = useState<NoteToastLine | null>(null);
  const isOpen = useRef(open);
  isOpen.current = open;
  /** A line of ours stands in the reader's slot. */
  const inSlot = useRef(false);
  const show = useCallback(
    (l: NoteToastLine | null) => {
      if (isOpen.current) return setLine(l);
      if (!l && !inSlot.current) return;
      inSlot.current = !!l;
      say(l, () => void (inSlot.current = false));
    },
    [say],
  );
  // The peek closed with a line up: it goes on in the reader's slot.
  useEffect(() => {
    if (open || !line) return;
    setLine(null);
    inSlot.current = true;
    say(line, () => void (inSlot.current = false));
  }, [open, line, say]);
  const mark = useCallback((slug: string, id: string | null) => setMade((m) => new Map(m).set(slug, id)), []);

  const aside = useCallback(
    (id: string) => {
      show(null);
      client.recall.suspendCard({ id }).then(
        () => show({ kind: 'toast', text: CARD_COPY.aside }),
        () => show({ kind: 'amber', text: CARD_COPY.asideFailed, action: { label: 'Try again', onPress: () => aside(id) }, stays: true }),
      );
    },
    [client, show],
  );
  const undo = useCallback(
    (slug: string, id: string, keys: boolean) => {
      show(null);
      mark(slug, null);
      client.concepts.undoCard({ id }).catch((e: unknown) => {
        const fault = undoFault(codeOf(e));
        if (!fault) return;
        mark(slug, id);
        const action = fault.next === 'aside' ? { label: 'Set aside', onPress: () => aside(id) } : { label: 'Try again', onPress: (k: boolean) => undo(slug, id, k) };
        show({ kind: 'amber', text: fault.text, action, stays: true, keys });
      });
    },
    [client, show, mark, aside],
  );
  const save = useCallback(
    (slug: string) => {
      show(null);
      setBusy(slug);
      client.concepts
        .saveCard({ slug })
        .then(
          ({ cardId, created }) => {
            mark(slug, cardId);
            show(savedLine(created, (keys) => undo(slug, cardId, keys)));
          },
          (e: unknown) => {
            const fault = saveFault(codeOf(e));
            show({ kind: 'amber', text: fault.text, action: fault.again ? { label: 'Try again', onPress: () => save(slug) } : undefined, stays: fault.again });
          },
        )
        .finally(() => setBusy(null));
    },
    [client, show, mark, undo],
  );

  /** Her card for this concept: made or undone here, else as the server has it. */
  const carded = useCallback((s: ConceptStanding) => (made.has(s.slug) ? made.get(s.slug) !== null : s.carded), [made]);
  return { carded, save, busy, line, done: useCallback(() => setLine(null), []) };
}
