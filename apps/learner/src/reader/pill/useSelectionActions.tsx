import { ApiCallError } from '@skillrx/api-client';
import type { Block, SavedItem } from '@skillrx/contracts';
import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { useOnline } from '../../network/useOnline';
import { SAVE_COPY, targetOf, undoFault } from '../../saved/model';
import { savedPaletteOf } from '../../saved/palette';
import { SaveSheet } from '../../saved/SaveSheet';
import { useSaveSheet } from '../../saved/useSaveSheet';
import { useSession } from '../../session/context';
import { FootToast } from '../FootToast';
import type { NoteToasts } from '../noteToasts';
import type { NoteToastLine } from '../NoteToast';
import { useHighlighter } from '../marks/useHighlighter';
import type { Picked } from '../rx/anchor';
import type { HighlightList } from '../rx/useHighlights';
import type { NoteSelection } from '../rx/useNoteSelection';
import { readerButtons, readerQuietButtons, useReaderTheme } from '../theme';
import { SelectionPill } from './SelectionPill';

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
  /** The doctor's highlights in this note: "Highlight" adds to them. */
  list: HighlightList;
  /** One toast at a time in the reader. */
  toasts: NoteToasts;
  onReload: () => void;
  onMarks: () => void;
}

/**
 * The selection pill's three actions in the reader (Decision Log D-63 and D-65; the pill's rules 19 and 23): Ask Rx
 * opens the conversation on the selected words; Highlight makes them the doctor's own highlight; Save section opens
 * the save sheet for the section they are in. Highlight and Save let go of the selection as they are taken, so what
 * answers ("Highlighted.", with Undo) stands alone where the pill was. Returns what the reader places: the pill slot's
 * content and the sheet.
 */
export function useSelectionActions({ selection, asking, float, topic, version, blocks, list, toasts, onReload, onMarks }: Args) {
  const t = useReaderTheme();
  const { client } = useSession();
  const online = useOnline();
  const [line, setLine] = useState<NoteToastLine | null>(null);
  /** Another toast took the slot: this one goes. A line that waits for its Undo stays. */
  const yieldSlot = useCallback(() => setLine((l) => (l?.stays ? l : null)), []);
  const say = useCallback(
    (l: NoteToastLine | null) => {
      if (l) toasts.take(yieldSlot);
      setLine(l);
    },
    [toasts, yieldSlot],
  );
  const done = useCallback(() => setLine(null), []);

  const highlight = useHighlighter({ slug: topic.slug, version, online, list, say, onReload, onMarks });

  /** Undo after Remove: the item comes back as it was. A failure with no answer keeps the line, and its Undo. */
  const restore = useCallback(
    (item: SavedItem, limit: number, byKeys: boolean) => {
      say(null);
      client.saved.restore({ id: item.id }).catch((e: unknown) => {
        const { text, again } = undoFault(e instanceof ApiCallError ? e.code : 'BAD_RESPONSE', limit);
        say({ kind: 'amber', text, action: again ? { label: 'Undo', onPress: (keys) => restore(item, limit, keys) } : undefined, stays: again, keys: byKeys && again });
      });
    },
    [client, say],
  );
  const sheet = useSaveSheet({
    onSaved: useCallback((_item: SavedItem, _label: string | null, was: 'new' | 'changed') => say({ kind: 'toast', text: was === 'new' ? SAVE_COPY.saved : SAVE_COPY.changed }), [say]),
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
  const onSave = useCallback(
    (picked: Picked) => {
      const target = targetOf(topic, blocks, picked.anchor.block);
      letGo();
      if (!target) return;
      // One thing at a time: a line still over the foot ("Saved.") goes as the sheet comes.
      say(null);
      start(target);
    },
    [topic, blocks, letGo, say, start],
  );
  const palette = useMemo(() => savedPaletteOf(t, readerButtons(t), readerQuietButtons(t)), [t]);

  return {
    /** Over the foot of the note: what can be done with the selected words and, under it, what was done. */
    pill: (
      <>
        <SelectionPill store={selection.store} quiet={asking.quiet} onAsk={asking.onAsk} onHighlight={onHighlight} onSave={onSave} onResize={selection.reread} onClear={letGo} />
        {float.keep}
        <FootToast line={line} onDone={done} column={float.column} lift={float.lift} />
      </>
    ),
    overlay: <SaveSheet view={sheet.view} onClose={sheet.close} onPick={sheet.pick} onType={sheet.type} onSave={() => void sheet.save()} onRemove={sheet.remove} onRetry={sheet.retry} palette={palette} />,
  };
}
