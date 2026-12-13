import type { Block, Highlight, RxAnchor } from '@skillrx/contracts';
import { SideDrawer, Sheet } from '@skillrx/ui';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { useOnline } from '../../network/useOnline';
import { useSession } from '../../session/context';
import type { Section } from '../model';
import type { NoteToastLine } from '../NoteToast';
import { focusIfLost, focusIn, rememberFocus, watchEscape } from '../rx/domSelection';
import type { HighlightList, HighlightsStatus } from '../rx/useHighlights';
import { useReaderTheme } from '../theme';
import type { MarksDoor } from './MarksDoor';
import { markRows, tabName, type MarkRow } from './markRows';
import { MY_MARKS_ID, MyMarks, type MarksFrame } from './MyMarks';

const WEB = Platform.OS === 'web';
/** The drawer's width on a tablet held upright (board PenMarksPortrait). */
const DRAWER_WIDTH = 420;
/** How long the row the note's tab opened stays edged. */
const LIT_MS = 2400;

interface Args {
  /** How Ask Rx opens in this window (the layout seam): My marks takes the same place beside the note, a drawer where Ask Rx docks, the sheet elsewhere. */
  rx: 'sheet' | 'panel' | 'dock';
  mine: { all: readonly Highlight[]; status: HighlightsStatus; list: HighlightList };
  /** The blocks this doctor is shown, and the note's sections over them. */
  blocks: readonly Block[];
  sections: readonly Section[];
  /** Opens a place in the note: the doctor's own move. */
  go: (anchor: RxAnchor) => void;
  /** Loads the note again (it was republished while open). */
  onReload: () => void;
  /** My marks is opening; `beside`: as the side panel, which takes the place of whatever is there. */
  onOpen: (beside: boolean) => void;
}

/**
 * My marks in the reader (boards PenMarksPhone, PenMarksPortrait, PenMarksTablet; "Keep them" rules 8 and 10 to 12):
 * the list, its doors, and Remove. A removal is held here while its toast offers Undo (about 6 seconds): the mark is
 * off the note and the list at once, and the server is told only when the toast goes, when My marks closes, when
 * another mark is removed or when the doctor leaves the note. So Undo is never a new keep, which the server could
 * refuse. A removal that does not get through puts the mark back and says so.
 */
export function useMyMarks({ rx, mine, blocks, sections, go, onReload, onOpen }: Args) {
  const t = useReaderTheme();
  const { client } = useSession();
  const online = useOnline();
  const frame: MarksFrame = rx === 'panel' ? 'panel' : rx === 'dock' ? 'drawer' : 'sheet';
  const { all, status, list } = mine;
  const rows = useMemo(() => markRows(all, blocks, sections), [all, blocks, sections]);
  const [isOpen, setOpen] = useState(false);
  const [lit, setLit] = useState<{ id: string; keys: boolean } | null>(null);
  const [toast, setToast] = useState<NoteToastLine | null>(null);
  const now = useRef({ online, rows });
  now.current = { online, rows };

  /** The removal whose Undo is on offer. */
  const pending = useRef<Highlight | null>(null);
  /** Tells the server of the held removal. If it does not get through, the mark is back, and My marks says so. */
  const flush = useCallback(() => {
    const h = pending.current;
    pending.current = null;
    if (!h) return;
    client.highlights.remove({ id: h.id }).then(
      () => list.back(h.id),
      () => {
        list.back(h.id, h);
        setToast({ kind: 'amber', lead: 'Not removed.', text: now.current.online ? 'Something went wrong.' : 'You’re offline.' });
      },
    );
  }, [client, list]);
  useEffect(() => flush, [flush]);

  const undo = useCallback(
    (byKeys: boolean) => {
      const h = pending.current;
      pending.current = null;
      setToast(null);
      if (!h) return;
      list.back(h.id, h);
      setLit({ id: h.id, keys: byKeys });
    },
    [list],
  );
  const remove = useCallback(
    (row: MarkRow, byKeys: boolean) => {
      flush();
      const h = all.find((x) => x.id === row.id);
      if (!h) return;
      pending.current = h;
      list.hold(h.id);
      setLit(null);
      setToast({ kind: 'toast', text: 'Removed from My marks.', action: { label: 'Undo', onPress: undo }, keys: byKeys });
    },
    [all, list, flush, undo],
  );
  const toastDone = useCallback(() => {
    flush();
    setToast(null);
  }, [flush]);

  const close = useCallback(() => {
    flush();
    setToast(null);
    setLit(null);
    setOpen(false);
  }, [flush]);
  /** Opens My marks; `key`: at the mark the note's tab stands for. */
  const open = useCallback(
    (key?: string) => {
      onOpen(frame === 'panel');
      const at = key ? now.current.rows.find((r) => r.key === key) : undefined;
      setLit(at ? { id: at.id, keys: false } : null);
      setOpen(true);
      if (status === 'failed') list.refresh();
    },
    [frame, onOpen, status, list],
  );
  useEffect(() => {
    if (!lit) return;
    const id = setTimeout(() => setLit(null), LIT_MS);
    return () => clearTimeout(id);
  }, [lit]);

  // Beside the note on the web: the keyboard goes into My marks as it opens, and Esc closes it while the keyboard is in it.
  const beside = WEB && isOpen && frame === 'panel';
  useEffect(() => {
    if (!beside) return;
    const giveBack = rememberFocus();
    focusIn(MY_MARKS_ID);
    const unwatch = watchEscape(MY_MARKS_ID, close);
    return () => {
      unwatch();
      // The panel leaves the page with this render: the keyboard goes back to what opened it, once it is nowhere.
      setTimeout(giveBack, 0);
    };
  }, [beside, close]);
  // A row that is removed, or a toast that goes, takes the keyboard with it: it stays in My marks.
  const shown = WEB && isOpen;
  useEffect(() => {
    if (!shown) return;
    const id = setTimeout(() => focusIfLost(MY_MARKS_ID), 0);
    return () => clearTimeout(id);
  }, [shown, rows.length, toast]);

  const openRow = useCallback(
    (row: MarkRow) => {
      if (!row.opens) return;
      if (frame !== 'panel') close();
      go(row.opens);
    },
    [frame, close, go],
  );
  const surface = isOpen ? (
    <MyMarks frame={frame} rows={rows} status={status} lit={lit} toast={toast} onToastDone={toastDone} onOpen={openRow} onRemove={remove} onRetry={list.refresh} onReload={onReload} onClose={close} />
  ) : null;
  const door = useMemo<MarksDoor>(() => ({ open, nameOf: (key, byRx) => tabName(now.current.rows.find((r) => r.key === key), byRx) }), [open]);

  return {
    /** How many marks the list holds: the doors say it ("My marks (5)"). */
    count: status === 'ready' ? rows.length : 0,
    isOpen,
    open,
    close,
    door,
    /** Beside the note (a tablet on its side, the web). */
    panel: frame === 'panel' ? surface : null,
    /** Over the note: the drawer on a tablet held upright, the sheet on a phone. */
    overlay:
      frame === 'drawer' ? (
        <SideDrawer open={isOpen} onClose={close} label="My marks" width={DRAWER_WIDTH} background={t.sheet} scrim={t.scrim} edge={t.sheetBorder}>
          {surface}
        </SideDrawer>
      ) : frame === 'sheet' ? (
        <Sheet open={isOpen} onClose={close} ownClose tall closeLabel="Close My marks" accessibilityLabel="My marks" colors={{ surface: t.sheet, scrim: t.scrim, handle: t.control, close: t.secondary }}>
          {surface}
        </Sheet>
      ) : null,
  };
}
