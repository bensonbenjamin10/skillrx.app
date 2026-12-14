import { ApiCallError } from '@skillrx/api-client';
import type { Block, Highlight, SavedItem, SavedLabel } from '@skillrx/contracts';
import { savedLabelDot } from '@skillrx/tokens';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { useOnline } from '../../network/useOnline';
import { SAVE_COPY, savedSection, targetOf, undoFault, withItem } from '../../saved/model';
import { savedPaletteOf } from '../../saved/palette';
import { SaveSheet } from '../../saved/SaveSheet';
import { useSavedList } from '../../saved/useSavedList';
import { useSaveSheet } from '../../saved/useSaveSheet';
import { useSession } from '../../session/context';
import { FootToast } from '../FootToast';
import type { NoteToasts } from '../noteToasts';
import type { NoteToastLine } from '../NoteToast';
import { useHighlighter } from '../marks/useHighlighter';
import { pickedKey, type Picked } from '../rx/anchor';
import { focusNoteIfLost, holdSelectionTint } from '../rx/domSelection';
import type { HighlightList } from '../rx/useHighlights';
import type { NoteSelection } from '../rx/useNoteSelection';
import { readerButtons, readerQuietButtons, useReaderTheme } from '../theme';
import { SelectionPill } from './SelectionPill';

/** The web: the sheet has gone and the pill's button it came from is no more, so the keyboard goes to the note. */
const AFTER_SHEET = Platform.OS === 'web' ? () => setTimeout(focusNoteIfLost, 0) : undefined;

interface Args {
  selection: NoteSelection;
  /** Ask Rx's part of the pill: the selection it is open on (no pill for it), and what "Ask Rx" does. */
  asking: { quiet: string | null; onAsk: (picked: Picked) => void };
  /** How a toast over the foot is placed beside Rx's strip, and the toast of "Keep them", which shares the slot. */
  float: { column: boolean; lift: boolean; keep: ReactNode };
  topic: { slug: string; title: string };
  /** The version of the note on screen. */
  version: number;
  /** The blocks this doctor is shown, in order. */
  blocks: readonly Block[];
  /** The doctor's highlights in this note: "Highlight" adds to them. `all`: as the server has them. */
  all: readonly Highlight[];
  list: HighlightList;
  /** One toast at a time in the reader. */
  toasts: NoteToasts;
  onReload: () => void;
  onMarks: () => void;
}

/**
 * The selection pill's three actions in the reader (Decision Log D-63 and D-65; the pill's rules 19 and 23): Ask Rx
 * opens the conversation on the selected words; Highlight makes them the doctor's own highlight; Save section opens
 * the save sheet for the section they are in. Highlight lets go of the selection as it is taken and turns the words
 * yellow at once (`useHighlighter`), so what answers ("Highlighted.", with Undo) stands alone where the pill was; Save keeps the selected words tinted under the sheet
 * (on the web a tint of its own holds them, as the sheet's fields take the browser's selection) and lets go of them
 * when it closes. The doctor's Saved list is read when the note opens and after each save, so the
 * pill reads "Saved" on a section that is saved already. Returns what the reader places: the pill slot's content and
 * the sheet, and `say` for another owner's line in the same slot.
 */
export function useSelectionActions({ selection, asking, float, topic, version, blocks, all, list, toasts, onReload, onMarks }: Args) {
  const t = useReaderTheme();
  const { client } = useSession();
  const online = useOnline();
  const [line, setLine] = useState<NoteToastLine | null>(null);
  /** The line in the slot, and what its owner is told when it leaves: it timed out, another took its place, the doctor selected again or left the note. */
  const standing = useRef<{ line: NoteToastLine; gone?: () => void } | null>(null);
  const put = useCallback((l: NoteToastLine | null, onGone?: () => void) => {
    const was = standing.current;
    standing.current = l ? { line: l, gone: onGone } : null;
    setLine(l);
    was?.gone?.();
  }, []);
  /** Another toast took the slot: this one goes. A line that waits for its Undo stays. */
  const yieldSlot = useCallback(() => {
    if (!standing.current?.line.stays) put(null);
  }, [put]);
  const say = useCallback(
    (l: NoteToastLine | null, onGone?: () => void) => {
      if (l) toasts.take(yieldSlot);
      put(l, onGone);
    },
    [toasts, yieldSlot, put],
  );
  const done = useCallback(() => put(null), [put]);
  // A new selection is the doctor moving on: the line standing where its pill comes goes (rules 14 and 22).
  const { store } = selection;
  useEffect(
    () =>
      store.subscribe(() => {
        if (store.get()) put(null);
      }),
    [store, put],
  );
  // Leaving the note is moving on too.
  useEffect(() => () => standing.current?.gone?.(), []);

  const highlight = useHighlighter({ slug: topic.slug, version, blocks, online, all, list, say, onReload, onMarks });

  const saved = useSavedList();
  /** Undo after Remove: the item comes back as it was. A failure with no answer keeps the line, and its Undo. */
  const restore = useCallback(
    (item: SavedItem, limit: number, byKeys: boolean) => {
      say(null);
      client.saved.restore({ id: item.id }).then(
        ({ item: back }) => saved.patch((l) => withItem(l, back)),
        (e: unknown) => {
          const { text, again } = undoFault(e instanceof ApiCallError ? e.code : 'BAD_RESPONSE', limit);
          say({ kind: 'amber', text, action: again ? { label: 'Undo', onPress: (keys) => restore(item, limit, keys) } : undefined, stays: again, keys: byKeys && again });
        },
      );
    },
    [client, saved, say],
  );
  // "Saved to ● Night before." under a label, "Saved." with none (rule 13; "Open Saved" comes with Library › Saved).
  const sheet = useSaveSheet({
    saved,
    onSaved: useCallback(
      (_item: SavedItem, label: SavedLabel | null, was: 'new' | 'changed') =>
        say(was === 'changed' ? { kind: 'toast', text: SAVE_COPY.changed } : label ? { kind: 'toast', text: SAVE_COPY.savedTo, tail: { dot: savedLabelDot[label.colour], text: `${label.name}.` } } : { kind: 'toast', text: SAVE_COPY.saved }),
      [say],
    ),
    onRemoved: useCallback((item: SavedItem, limit: number) => say({ kind: 'toast', text: SAVE_COPY.removed, action: { label: 'Undo', onPress: (keys) => restore(item, limit, keys) } }), [say, restore]),
  });

  const { letGo } = selection;
  const onHighlight = useCallback(
    (picked: Picked, byKeys: boolean) => {
      letGo();
      highlight(picked, byKeys);
    },
    [letGo, highlight],
  );
  const { start } = sheet;
  /** The selection the save sheet is open on: its words stay tinted under the sheet, with no pill, until it closes. */
  const [saving, setSaving] = useState<string | null>(null);
  const unhold = useRef<(() => void) | null>(null);
  const onSave = useCallback(
    (picked: Picked) => {
      const target = targetOf(topic, blocks, picked.anchor.block);
      if (!target) return letGo();
      // One thing at a time: a line still over the foot ("Saved.") goes as the sheet comes.
      say(null);
      unhold.current?.();
      unhold.current = holdSelectionTint();
      setSaving(pickedKey(picked.anchor));
      start(target);
    },
    [topic, blocks, letGo, say, start],
  );
  const sheetOpen = !!sheet.view;
  useEffect(() => {
    if (sheetOpen || saving === null) return;
    setSaving(null);
    unhold.current?.();
    unhold.current = null;
    letGo();
  }, [sheetOpen, saving, letGo]);
  useEffect(() => () => unhold.current?.(), []);
  const mine = saved.list;
  const isSaved = useCallback(
    (picked: Picked) => {
      const target = mine ? targetOf(topic, blocks, picked.anchor.block) : null;
      return !!target && !!mine && !!savedSection(mine, target);
    },
    [mine, topic, blocks],
  );
  const palette = useMemo(() => savedPaletteOf(t, readerButtons(t), readerQuietButtons(t)), [t]);

  return {
    /** Puts a line in this slot for another owner (a concept's Save as card, after its peek closed); one at a time. */
    say,
    /** Over the foot of the note: what can be done with the selected words and, under it, what was done. */
    pill: (
      <>
        <SelectionPill store={selection.store} quiet={saving ?? asking.quiet} onAsk={asking.onAsk} onHighlight={onHighlight} onSave={onSave} isSaved={isSaved} onResize={selection.reread} onClear={letGo} />
        {float.keep}
        <FootToast line={line} onDone={done} column={float.column} lift={float.lift} />
      </>
    ),
    overlay: <SaveSheet view={sheet.view} onClose={sheet.close} onPick={sheet.pick} onType={sheet.type} onName={sheet.name} onTypeName={sheet.typeName} onSave={() => void sheet.save()} onRemove={sheet.remove} onRetry={sheet.retry} palette={palette} onDismiss={AFTER_SHEET} />,
  };
}
