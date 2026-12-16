import { font, radius, type } from '@skillrx/tokens';
import { Button, CloseButton, Skeleton, type Bone } from '@skillrx/ui';
import { useCallback, useEffect, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NoteToast, type NoteToastLine } from '../NoteToast';
import type { HighlightsStatus } from '../rx/useHighlights';
import { readerButtons, useReaderTheme } from '../theme';
import { emptyLine, filterRows, type MarkFilter } from './filter';
import { MarkFilterChips } from './MarkFilterChips';
import { countLine, nudge, type MarkRow } from './markRows';
import { nearRows } from './near';
import { MarkRowView } from './MarkRowView';
import { ShowMyInk } from './ShowMyInk';
import { useInkMarksHere } from './useInkMarks';

/** The frame My marks is in: beside the note, a drawer over it, or the sheet. */
export type MarksFrame = 'panel' | 'drawer' | 'sheet';
export const MY_MARKS_ID = 'my-marks';

export interface MyMarksProps {
  frame: MarksFrame;
  rows: readonly MarkRow[];
  status: HighlightsStatus;
  /** The row the note's tab opened, or whose Remove was undone. */
  lit: { id: string; keys: boolean } | null;
  toast: NoteToastLine | null;
  onToastDone: () => void;
  onOpen: (row: MarkRow) => void;
  onRemove: (row: MarkRow, byKeys: boolean) => void;
  /** The listing failed: asks again. */
  onRetry: () => void;
  /** The note was republished while it was open: loads it again. */
  onReload: () => void;
  onClose: () => void;
  /** The typed-note field ("Note on …", R1-158), above the privacy line. */
  field?: ReactNode;
  /** Watch later in this note (design pass W1): its own card under the marks, only when something waits. */
  watchLater?: ReactNode;
  /** The title, for whoever moves a screen reader to it as My marks opens (the drawer). */
  titleRef?: RefObject<ComponentRef<typeof Text> | null>;
}

/** My marks takes the keyboard as a whole when it opens beside the note: no ring round the panel for that, and a name for what the keyboard is now in. */
// The web's focus ring only: Android cannot parse `outlineStyle: none` (R1-167 device check).
const NO_RING = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;
const REGION = Platform.OS === 'web' ? ({ role: 'region', 'aria-label': 'My marks' } as const) : {};
const BONES: readonly Bone[] = [{ h: 84, r: 16 }, { h: 64, r: 16 }, { h: 84, r: 16 }];
const PAD = { panel: 20, drawer: 20, sheet: 0 } as const;
const WEB = Platform.OS === 'web';
/** On the web, over the list (board PenWeb2): her ink shows here, and nothing is drawn (contract v2.1 has no web writer). On `meter`, the theme's quiet neutral grey, as the board's light panel (review L6). */
const WEB_INK_LINE = 'On the web you can read your ink, highlight and write notes. Drawing needs the app on a phone or tablet.';

/**
 * My marks (boards PenMarksPhone, PenMarksPortrait, PenMarksTablet; "Keep them" rules 10 to 12): the doctor's marks in
 * the open note, in the note's order, each with Remove. One surface in three frames: beside the note on a tablet on
 * its side and the web, a drawer from the right on a tablet held upright, the sheet on a phone. The toast that answers
 * a Remove stands over the foot of the list, where the doctor is looking. What is not built yet has no row here and no
 * control. Her handwriting is a row per block she wrote on, with "Show my ink" at the foot (R1-170, behind the pen's switch). Typed notes are rows among the marks, and the foot holds the field that
 * writes one (R1-158). What waits in Watch later in this note has its own card under the marks (board PenStates).
 * With the pen, chips over the list choose All, Ink, Highlights or Notes (board PenAcrossApp, R1-173).
 */
export function MyMarks({ frame, rows: marks, status, lit, toast, onToastDone, onOpen, onRemove, onRetry, onReload, onClose, field, watchLater, titleRef }: MyMarksProps) {
  const t = useReaderTheme();
  // Her ink (R1-170): a row per block she wrote on, among her marks, and "Show my ink" at the foot while she has ink here.
  const ink = useInkMarksHere();
  const rows = ink ? ink.merge(marks) : marks;
  const inkSwitch = ink && (ink.rows.length > 0 || !ink.shown) ? <ShowMyInk on={ink.shown} onChange={ink.show} /> : null;
  // The chips (R1-173): with the pen only. A row the note's tab lights is always shown: the chips go back to All.
  const [filter, setFilter] = useState<MarkFilter>('all');
  const chips = ink && status === 'ready' && rows.length > 0;
  const shown = chips ? filterRows(rows, filter) : rows;
  const pad = PAD[frame];
  const edge = { borderColor: t.sheetBorder };
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  /** Where each row is in the list, and what of the list is in view: a lit row is scrolled to only when part of it is out of view. */
  const spans = useRef(new Map<string, { y: number; h: number }>());
  const view = useRef({ y: 0, h: 0 });
  const litId = lit?.id;
  /** A lit row waiting for the list to be laid out again with every row (review L5). */
  const pending = useRef<string | null>(null);
  const scrollToRow = (rowId: string) => {
    const row = spans.current.get(rowId);
    const y = row ? nudge(row, view.current) : null;
    if (y !== null) scroller.current?.scrollTo({ y, animated: true });
  };
  useEffect(() => {
    if (!litId) return;
    // A chip on: the list goes back to All first, and the row is scrolled to once it is laid out there (its `onLayout`),
    // never from where it stood before (review L5).
    if (filter !== 'all') {
      pending.current = litId;
      setFilter('all');
      return;
    }
    const id = setTimeout(() => scrollToRow(litId), 60);
    return () => clearTimeout(id);
  }, [litId]);
  useEffect(() => {
    // A row whose place did not move under All gets no new layout: it is scrolled to after a moment instead.
    if (filter !== 'all' || !pending.current) return;
    const id = setTimeout(() => {
      const rowId = pending.current;
      pending.current = null;
      if (rowId) scrollToRow(rowId);
    }, 120);
    return () => clearTimeout(id);
  }, [filter]);
  // The rows near the view: an ink row paints its ink only then (R1-178). Worked out once a frame, after the rows'
  // layouts and scrolls of that frame, so opening My marks redraws the list once, not once per row (review M4).
  const [near, setNear] = useState<ReadonlySet<string>>(() => new Set());
  const frameId = useRef<number | null>(null);
  const look = () => {
    if (frameId.current !== null) return;
    frameId.current = requestAnimationFrame(() => {
      frameId.current = null;
      setNear((had) => nearRows(spans.current, view.current, had) ?? had);
    });
  };
  useEffect(
    () => () => {
      if (frameId.current !== null) cancelAnimationFrame(frameId.current);
    },
    [],
  );
  // One function for every row, so a memoized row draws again only when its own props change (review M4).
  const opened = useRef(onOpen);
  opened.current = onOpen;
  const removed = useRef(onRemove);
  removed.current = onRemove;
  const openRow = useCallback((r: MarkRow) => opened.current(r), []);
  const removeRow = useCallback((r: MarkRow, byKeys: boolean) => removed.current(r, byKeys), []);
  const laidOut = (rowId: string, y: number, h: number) => {
    spans.current.set(rowId, { y, h });
    look();
    if (pending.current !== rowId || filter !== 'all') return;
    pending.current = null;
    scrollToRow(rowId);
  };
  // One card for the list's three states with nothing to list (board PenStates, "My marks, nothing yet").
  const said = (title: string, body: string, action?: { label: string; onPress: () => void }) => (
    <View style={[styles.state, { backgroundColor: t.sheet, borderColor: t.sheetBorder }]}>
      <Text style={[styles.stateTitle, { color: t.ink }]}>{title}</Text>
      <Text style={[styles.stateBody, { color: t.muted }]}>{body}</Text>
      {action ? <Button variant="secondary" size="md" label={action.label} onPress={action.onPress} colors={readerButtons(t)} style={styles.stateAction} /> : null}
    </View>
  );
  const sub = status === 'ready' && rows.length > 0 ? countLine(rows.length) : status === 'loading' ? 'Loading…' : null;
  return (
    <View nativeID={MY_MARKS_ID} tabIndex={-1} {...REGION} style={[frame === 'sheet' ? styles.fills : styles.panel, frame === 'sheet' ? null : { backgroundColor: t.sheet }, NO_RING]}>
      <View style={[styles.head, frame === 'sheet' ? styles.headSheet : [styles.headEdge, edge, { paddingLeft: pad }, frame === 'drawer' && styles.headDrawer]]}>
        <View style={styles.titles}>
          <Text ref={titleRef} accessibilityRole="header" aria-level={2} style={[styles.title, { color: t.ink }]}>My marks</Text>
          {sub ? <Text style={[styles.sub, { color: t.muted }]}>{sub}</Text> : null}
        </View>
        <View style={frame === 'sheet' ? styles.closeSheet : [styles.closeBeside, frame === 'drawer' && styles.closeDrawer]}>
          <CloseButton onPress={onClose} accessibilityLabel="Close My marks" inset={0} color={t.secondary} />
        </View>
      </View>
      <ScrollView
        ref={scroller}
        style={styles.fills}
        // While a toast stands over the list's foot, the last row can be scrolled clear of it.
        contentContainerStyle={[styles.list, { paddingHorizontal: pad }, toast ? styles.listUnderToast : null]}
        scrollEventThrottle={64}
        onScroll={(e) => {
          view.current.y = e.nativeEvent.contentOffset.y;
          look();
        }}
        onLayout={(e) => {
          view.current.h = e.nativeEvent.layout.height;
          look();
        }}
      >
        {ink && WEB && status === 'ready' ? <Text style={[styles.web, { backgroundColor: t.meter, color: t.secondary }]}>{WEB_INK_LINE}</Text> : null}
        {status === 'loading' ? (
          <Skeleton bones={BONES} label="Loading your marks" tint={t.track} gap={12} />
        ) : status === 'failed' ? (
          said('Couldn’t load your marks', 'Check your connection and try again.', { label: 'Try again', onPress: onRetry })
        ) : status === 'stale' ? (
          said('This note was updated', 'Load the new note to see your marks in it.', { label: 'Reload', onPress: onReload })
        ) : rows.length === 0 ? (
          said('No marks in this note yet', ink ? 'Highlights, your pen, typed notes and what you keep from Rx collect here.' : 'Highlights, typed notes and what you keep from Rx collect here.')
        ) : (
          <>
            {chips ? <MarkFilterChips on={filter} onPick={setFilter} /> : null}
            {filter !== 'all' && shown.length === 0 ? <Text style={[styles.none, { color: t.muted }]}>{emptyLine(filter)}</Text> : null}
            {shown.map((r) => (
              <View key={r.id} onLayout={(e) => laidOut(r.id, e.nativeEvent.layout.y, e.nativeEvent.layout.height)}>
                <MarkRowView row={r} near={near.has(r.id)} lit={lit?.id === r.id ? lit : null} onOpen={openRow} onRemove={removeRow} />
              </View>
            ))}
          </>
        )}
        {status === 'loading' || status === 'stale' ? null : watchLater}
      </ScrollView>
      <View pointerEvents="box-none" style={[styles.toast, { paddingHorizontal: pad }]}>
        {/* At night the toast's surface is the rows' own: here it is one step lighter, so it reads as over them. */}
        <NoteToast line={toast} onDone={onToastDone} style={[styles.toastWide, toast?.kind === 'toast' && t.float === t.sheet ? { backgroundColor: t.control } : null]} />
      </View>
      <View style={[styles.foot, edge, { paddingHorizontal: pad }, frame === 'sheet' ? null : styles.footBeside]}>
        {inkSwitch}
        {field}
        <Text style={[styles.privacy, { color: t.muted }]}>Only you see your marks. Rx reads them only when you ask.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1 },
  fills: { flex: 1, minHeight: 0 },
  // The ✕ is 44 square at the row's right edge: the row is as tall, and the words stop short of it.
  head: { minHeight: 44, flexDirection: 'row', alignItems: 'center' },
  headSheet: { paddingBottom: 12 },
  headEdge: { paddingTop: 12, paddingBottom: 10, borderBottomWidth: 1 },
  // The drawer starts at the window's top, as Contents does: its title stands where that one's does.
  headDrawer: { paddingTop: 20 },
  // The ✕ stands on the title's line, 8 in from the edge beside the note (as Contents' ✕), at the sheet's own edge on a phone.
  closeSheet: { position: 'absolute', top: 0, right: 0, width: 44, height: 44 },
  closeBeside: { position: 'absolute', top: 2, right: 8, width: 44, height: 44 },
  closeDrawer: { top: 10 },
  titles: { flex: 1, minWidth: 0, gap: 1, paddingRight: 48 },
  title: { fontFamily: font.heading, fontSize: type.lead.size, lineHeight: 22 },
  sub: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  list: { paddingTop: 12, paddingBottom: 16, gap: 12 },
  listUnderToast: { paddingBottom: 72 },
  state: { alignItems: 'center', gap: 8, paddingVertical: 36, paddingHorizontal: 20, borderWidth: 1, borderRadius: radius.card },
  stateTitle: { fontFamily: font.heading, fontSize: type.lead.size, lineHeight: type.lead.line, textAlign: 'center' },
  stateBody: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, textAlign: 'center' },
  stateAction: { alignSelf: 'center', marginTop: 8 },
  // Over the foot of the list, clear of the privacy line: it takes no room when nothing shows.
  toast: { marginTop: -60, minHeight: 60, justifyContent: 'flex-end', paddingBottom: 12 },
  toastWide: { alignSelf: 'stretch' },
  foot: { borderTopWidth: 1, paddingTop: 12, gap: 10 },
  footBeside: { paddingBottom: 16 },
  web: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, borderRadius: radius.md, paddingVertical: 10, paddingHorizontal: 12 },
  none: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, paddingVertical: 8 },
  privacy: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, textAlign: 'center' },
});
