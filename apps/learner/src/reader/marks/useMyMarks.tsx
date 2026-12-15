import type { Block, Highlight, RxAnchor } from '@skillrx/contracts';
import { SideDrawer, Sheet } from '@skillrx/ui';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { BackHandler, Platform, type Text } from 'react-native';
import { useOnline } from '../../network/useOnline';
import { useSession } from '../../session/context';
import type { Section } from '../model';
import type { NoteToastLine } from '../NoteToast';
import type { NoteToasts } from '../noteToasts';
import { focusIfLost, focusIn, rememberFocus, watchEscape } from '../rx/domSelection';
import type { HighlightList, HighlightsStatus } from '../rx/useHighlights';
import { useReaderTheme } from '../theme';
import type { MarksDoor } from './MarksDoor';
import { LIT_MS, markRows, tabName, type MarkRow } from './markRows';
import { placeNotes, sectionInView, withNotes } from '../notes/noteRows';
import { useNoteField } from '../notes/useNoteField';
import { useSectionNotes } from '../notes/useSectionNotes';
import { WatchLaterList } from '../listen/WatchLaterList';
import { NoteField } from './NoteField';
import { useWaiting } from './useWaiting';
import { REMOVED_WAITING } from './waitingHold';
import { MY_MARKS_ID, MyMarks, type MarksFrame } from './MyMarks';

const WEB = Platform.OS === 'web';
/** The drawer's width on a tablet held upright (board PenMarksPortrait). */
const DRAWER_WIDTH = 420;

interface Args {
  /** How Ask Rx opens in this window (the layout seam): My marks takes the same place beside the note, a drawer where Ask Rx docks, the sheet elsewhere. */
  rx: 'sheet' | 'panel' | 'dock';
  mine: { all: readonly Highlight[]; status: HighlightsStatus; list: HighlightList };
  /** The blocks this doctor is shown, every block of the note, and the note's sections over the shown ones. */
  blocks: readonly Block[];
  every: readonly Block[];
  sections: readonly Section[];
  /** The reader's toasts: one at a time. */
  toasts: NoteToasts;
  /** Opens a place in the note: the doctor's own move. */
  go: (anchor: RxAnchor) => void;
  /** Loads the note again (it was republished while open). */
  onReload: () => void;
  /** The open note, for her typed notes (R1-158): its slug, the version on screen, its title, and the block index in view. */
  note: { slug: string; version: number; title: string; at: number };
  /** My marks is opening; `beside`: as the side panel, which takes the place of whatever is there. */
  onOpen: (beside: boolean) => void;
}

/**
 * My marks in the reader (boards PenMarksPhone, PenMarksPortrait, PenMarksTablet; "Keep them" rules 8 and 10 to 12):
 * the list, its doors, and Remove. A removal is held here while its toast offers Undo (about 6 seconds): the mark is
 * off the note and the list at once, and the server is told only when the toast goes, when My marks closes, when
 * another mark is removed, when another toast takes its place or when the doctor leaves the note. So Undo is never a
 * new keep, which the server could refuse. A removal that does not get through puts the mark back and says so: in My
 * marks while it is open (after the Undo on offer, if there is one), in the note's own floating slot once it has
 * closed. A mark that "Keep them" keeps again while its removal is held is kept: the removal is dropped.
 */
export function useMyMarks({ rx, mine, blocks, every, sections, toasts, go, onReload, onOpen, note }: Args) {
  const t = useReaderTheme();
  const { client } = useSession();
  const online = useOnline();
  const frame: MarksFrame = rx === 'panel' ? 'panel' : rx === 'dock' ? 'drawer' : 'sheet';
  const { all, list } = mine;
  const notes = useSectionNotes(note.slug, note.version);
  const rows = useMemo(() => withNotes(markRows(all, blocks, sections, every), notes.all, blocks, sections, note.title), [all, blocks, sections, every, notes.all, note.title]);
  // The list is the highlights' listing; a republish seen by either is the list's. Her typed notes that could not be
  // listed are said over the field, with their own Try again, and the highlights still show.
  const status: HighlightsStatus = mine.status === 'stale' || notes.status === 'stale' ? 'stale' : mine.status;
  const places = useMemo(() => placeNotes(notes.all, blocks, sections), [notes.all, blocks, sections]);
  const inView = sectionInView(sections, note.at, note.title);
  const [isOpen, setOpen] = useState(false);
  const [lit, setLit] = useState<{ id: string; keys: boolean } | null>(null);
  // A note just saved is lit once, and scrolled to, as an Undo's is.
  const litSaved = useCallback((id: string) => setLit({ id, keys: false }), []);
  const field = useNoteField(notes, inView.section, litSaved);
  const [toast, setToast] = useState<NoteToastLine | null>(null);
  // Watch later in this note (R1-165): its removal is held as a highlight's is, and a failure is said the same way.
  const shownIds = useMemo(() => blocks.map((b) => b.id), [blocks]);
  const failed = useRef<(line: { lead: string; text: string }) => void>(() => undefined);
  const waiting = useWaiting(note.slug, shownIds, isOpen, (line) => failed.current(line));
  const now = useRef({ online, rows, isOpen, client, list, onOpen, waiting });
  now.current = { online, rows, isOpen, client, list, onOpen, waiting };

  const title = useRef<ComponentRef<typeof Text>>(null);
  /** The removal whose Undo is on offer. */
  const pending = useRef<Highlight | null>(null);
  /** A failure that came while another removal's Undo was on offer: said when that toast has gone. */
  const late = useRef<NoteToastLine | null>(null);
  /** A removal that did not get through, said where the doctor is: over the note, or in My marks after the Undo on offer. */
  failed.current = (line) => {
    if (!now.current.isOpen) toasts.say(line);
    else if (pending.current || now.current.waiting.holding()) late.current = { kind: 'amber', ...line };
    else setToast({ kind: 'amber', ...line });
  };
  /** Tells the server of the held removals (a mark's, a Watch later item's). If one does not get through, it is back, and the doctor is told where they are. */
  const flush = useCallback(() => {
    now.current.waiting.flush();
    const h = pending.current;
    pending.current = null;
    const { client: api, list: marks } = now.current;
    // "Keep them" kept it again meanwhile: it stays.
    if (!h || !marks.holds(h.id)) return;
    api.highlights.remove({ id: h.id }).then(
      () => marks.back(h.id),
      () => {
        marks.back(h.id, h);
        failed.current({ lead: 'Not removed.', text: now.current.online ? 'The mark is still here.' : 'You’re offline.' });
      },
    );
  }, []);
  // Leaving the note sends what is held.
  useEffect(() => flush, [flush]);
  /** The toast goes: a failure that waited behind it is said now. */
  const clear = useCallback(() => {
    setToast(late.current);
    late.current = null;
  }, []);
  /** The toast timed out, or another toast took its place: the removal is sent. */
  const settle = useCallback(() => {
    flush();
    clear();
  }, [flush, clear]);
  // A mark "Keep them" brought back while its removal was held is the doctor's again: its Undo has nothing to undo.
  useEffect(() => {
    const h = pending.current;
    if (!h || list.holds(h.id)) return;
    pending.current = null;
    clear();
  }, [all, list, clear]);

  const undo = useCallback(
    (byKeys: boolean) => {
      const h = pending.current;
      pending.current = null;
      clear();
      if (!h) return;
      list.back(h.id, h);
      setLit({ id: h.id, keys: byKeys });
    },
    [list, clear],
  );
  /** A typed note goes at once (the server keeps it 30 days): its Undo sends her words again with the next step. */
  const removeNote = useCallback(
    (row: MarkRow, byKeys: boolean) => {
      flush();
      setLit(null);
      const sent = notes.remove(row.id);
      const say = (line: { lead: string; text: string }) => (now.current.isOpen ? setToast({ kind: 'amber', ...line }) : toasts.say(line));
      const offline = () => !now.current.online;
      const undoNote = (keys: boolean) => {
        clear();
        void sent.then((d) => d && notes.restore(d).then((ok) => (ok ? setLit({ id: d.id, keys }) : say({ lead: 'Not undone.', text: offline() ? 'You’re offline.' : 'Your note stays deleted.' }))));
      };
      void sent.then((d) => d || say({ lead: 'Not removed.', text: offline() ? 'You’re offline.' : 'The note is still here.' }));
      toasts.take(settle);
      setToast({ kind: 'toast', text: 'Removed from My marks.', action: { label: 'Undo', onPress: undoNote }, keys: byKeys });
    },
    [notes, flush, clear, settle, toasts],
  );
  const remove = useCallback(
    (row: MarkRow, byKeys: boolean) => {
      if (row.body.kind === 'note') return removeNote(row, byKeys);
      flush();
      const h = all.find((x) => x.id === row.id);
      if (!h) return;
      pending.current = h;
      list.hold(h.id);
      setLit(null);
      toasts.take(settle);
      setToast({ kind: 'toast', text: 'Removed from My marks.', action: { label: 'Undo', onPress: undo }, keys: byKeys });
    },
    [all, list, flush, undo, settle, toasts, removeNote],
  );

  /** A Watch later item leaves the card at once; its Undo puts it back without the server (design pass W1 ruling). */
  const { remove: holdWaiting, undo: unholdWaiting } = waiting;
  const removeWaiting = useCallback(
    (block: string, byKeys: boolean) => {
      flush();
      holdWaiting(block);
      setLit(null);
      toasts.take(settle);
      setToast({ kind: 'toast', text: REMOVED_WAITING, action: { label: 'Undo', onPress: () => void (unholdWaiting(), clear()) }, keys: byKeys });
    },
    [flush, holdWaiting, unholdWaiting, clear, settle, toasts],
  );

  const close = useCallback(() => {
    flush();
    // A failure that waited for the toast is said over the note: My marks is going.
    if (late.current) toasts.say({ lead: late.current.lead ?? '', text: late.current.text });
    late.current = null;
    setToast(null);
    setLit(null);
    setOpen(false);
  }, [flush, toasts]);
  /** Opens My marks; `key`: at the mark the note's tab stands for. */
  const open = useCallback(
    (key?: string) => {
      now.current.onOpen(frame === 'panel');
      const at = key ? now.current.rows.find((r) => r.key === key) : undefined;
      setLit(at ? { id: at.id, keys: false } : null);
      setOpen(true);
      if (mine.status === 'failed') list.refresh();
      if (notes.status === 'failed') notes.refresh();
    },
    [frame, mine.status, notes, list],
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
  // Android's Back closes My marks beside the note, as it closes the drawer and the sheet.
  const besideApp = !WEB && isOpen && frame === 'panel';
  useEffect(() => {
    if (!besideApp) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => sub.remove();
  }, [besideApp, close]);
  // A row that is removed, or a toast that goes, takes the keyboard with it: it stays in My marks.
  const shown = WEB && isOpen;
  useEffect(() => {
    if (!shown) return;
    const id = setTimeout(() => focusIfLost(MY_MARKS_ID), 0);
    return () => clearTimeout(id);
  }, [shown, rows.length, toast, status]);

  const openRow = useCallback(
    (row: MarkRow) => {
      if (!row.opens) return;
      if (frame !== 'panel') close();
      go(row.opens);
    },
    [frame, close, go],
  );
  const { items: waitingItems, again: waitingAgain } = waiting;
  const openWaiting = useCallback(
    (block: string) => {
      if (frame !== 'panel') close();
      go({ block });
    },
    [frame, close, go],
  );
  const { refresh: notesAgain } = notes;
  const retry = useCallback(() => {
    list.refresh();
    notesAgain();
    waitingAgain();
  }, [list, notesAgain, waitingAgain]);
  const surface = isOpen ? (
    <MyMarks frame={frame} rows={rows} status={status} lit={lit} toast={toast} onToastDone={settle} onOpen={openRow} onRemove={remove} onRetry={retry} onReload={onReload} onClose={close} titleRef={title} field={<NoteField field={field} on={inView.title} />} watchLater={<WatchLaterList card items={waitingItems} onOpen={openWaiting} onRemove={removeWaiting} />} />
  ) : null;
  const door = useMemo<MarksDoor>(() => ({ open, nameOf: (key, byRx) => tabName(now.current.rows.find((r) => r.key === key), byRx) }), [open]);

  return {
    /** How many marks the list holds: the doors say it ("My marks (5)"). */
    count: status === 'ready' ? rows.length : 0,
    /** The list has loaded: the doors count her ink with it only then (R1-170 review L5). */
    ready: status === 'ready',
    /** Where the note draws her typed notes (at the end of their sections). */
    places,
    isOpen,
    open,
    close,
    door,
    /** A video or lesson in the note played to its end: it leaves Watch later (R1-165). */
    mediaDone: waiting.done,
    /** Beside the note (a tablet on its side, the web). */
    panel: frame === 'panel' ? surface : null,
    /** Over the note: the drawer on a tablet held upright, the sheet on a phone. */
    overlay:
      frame === 'drawer' ? (
        <SideDrawer open={isOpen} onClose={close} label="My marks" width={DRAWER_WIDTH} background={t.sheet} scrim={t.scrim} edge={t.sheetBorder} heading={title}>
          {surface}
        </SideDrawer>
      ) : frame === 'sheet' ? (
        <Sheet open={isOpen} onClose={close} ownClose tall closeLabel="Close My marks" accessibilityLabel="My marks" colors={{ surface: t.sheet, scrim: t.scrim, handle: t.control, close: t.secondary }}>
          {surface}
        </Sheet>
      ) : null,
  };
}
