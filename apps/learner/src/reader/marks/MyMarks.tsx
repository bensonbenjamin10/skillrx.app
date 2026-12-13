import { font, type } from '@skillrx/tokens';
import { Button, CloseButton, Skeleton, type Bone } from '@skillrx/ui';
import { useEffect, useRef, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NoteToast, type NoteToastLine } from '../NoteToast';
import type { HighlightsStatus } from '../rx/useHighlights';
import { readerButtons, useReaderTheme } from '../theme';
import { countLine, type MarkRow } from './markRows';
import { MarkRowView } from './MarkRowView';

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
}

/** My marks takes the keyboard as a whole when it opens beside the note: no ring round the panel for that. */
const NO_RING = { outlineStyle: 'none' } as object;
const BONES: readonly Bone[] = [{ h: 84, r: 16 }, { h: 64, r: 16 }, { h: 84, r: 16 }];
const PAD = { panel: 20, drawer: 20, sheet: 0 } as const;

/**
 * My marks (boards PenMarksPhone, PenMarksPortrait, PenMarksTablet; "Keep them" rules 10 to 12): the doctor's marks in
 * the open note, in the note's order, each with Remove. One surface in three frames: beside the note on a tablet on
 * its side and the web, a drawer from the right on a tablet held upright, the sheet on a phone. The toast that answers
 * a Remove stands over the foot of the list, where the doctor is looking. What is not built yet has no row here and no
 * control: handwriting, typed notes and "Watch later" come with the pen and the player.
 */
export function MyMarks({ frame, rows, status, lit, toast, onToastDone, onOpen, onRemove, onRetry, onReload, onClose }: MyMarksProps) {
  const t = useReaderTheme();
  const pad = PAD[frame];
  const edge = { borderColor: t.sheetBorder };
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const tops = useRef(new Map<string, number>());
  const litId = lit?.id;
  useEffect(() => {
    if (!litId) return;
    const id = setTimeout(() => {
      const y = tops.current.get(litId);
      if (y !== undefined) scroller.current?.scrollTo({ y: Math.max(0, y - 12), animated: true });
    }, 60);
    return () => clearTimeout(id);
  }, [litId]);
  const said = (title: string, body: string, action?: { label: string; onPress: () => void }) => (
    <View style={styles.state}>
      <Text style={[styles.stateTitle, { color: t.ink }]}>{title}</Text>
      <Text style={[styles.stateBody, { color: t.muted }]}>{body}</Text>
      {action ? <Button variant="secondary" size="md" label={action.label} onPress={action.onPress} colors={readerButtons(t)} style={styles.stateAction} /> : null}
    </View>
  );
  const sub = status === 'ready' ? (rows.length === 0 ? 'None in this note yet' : countLine(rows.length)) : status === 'loading' ? 'Loading…' : null;
  return (
    <View nativeID={MY_MARKS_ID} tabIndex={-1} style={[frame === 'sheet' ? styles.fills : styles.panel, frame === 'sheet' ? null : { backgroundColor: t.sheet }, NO_RING]}>
      <View style={[styles.head, frame === 'sheet' ? styles.headSheet : [styles.headEdge, edge, { paddingLeft: pad }, frame === 'drawer' && styles.headDrawer]]}>
        <View style={styles.titles}>
          <Text accessibilityRole="header" aria-level={2} style={[styles.title, { color: t.ink }]}>My marks</Text>
          {sub ? <Text style={[styles.sub, { color: t.muted }]}>{sub}</Text> : null}
        </View>
        <View style={frame === 'sheet' ? styles.closeSheet : [styles.closeBeside, frame === 'drawer' && styles.closeDrawer]}>
          <CloseButton onPress={onClose} accessibilityLabel="Close My marks" inset={0} color={t.secondary} />
        </View>
      </View>
      <ScrollView ref={scroller} style={styles.fills} contentContainerStyle={[styles.list, { paddingHorizontal: pad }]}>
        {status === 'loading' ? (
          <Skeleton bones={BONES} label="Loading your marks" tint={t.track} gap={12} />
        ) : status === 'failed' ? (
          said('Couldn’t load your marks.', 'Check your connection and try again.', { label: 'Try again', onPress: onRetry })
        ) : status === 'stale' ? (
          said('This note was updated.', 'Load the new note to see your marks in it.', { label: 'Reload', onPress: onReload })
        ) : rows.length === 0 ? (
          said('No marks in this note yet.', 'When Rx shows you marks in the note, tap “Keep them” and they stay here.')
        ) : (
          rows.map((r) => (
            <View key={r.id} onLayout={(e) => tops.current.set(r.id, e.nativeEvent.layout.y)}>
              <MarkRowView row={r} lit={lit?.id === r.id ? lit : null} onOpen={() => onOpen(r)} onRemove={(byKeys) => onRemove(r, byKeys)} />
            </View>
          ))
        )}
      </ScrollView>
      <View pointerEvents="box-none" style={[styles.toast, { paddingHorizontal: pad }]}>
        <NoteToast line={toast} onDone={onToastDone} style={styles.toastWide} />
      </View>
      <View style={[styles.foot, edge, { paddingHorizontal: pad }, frame === 'sheet' ? null : styles.footBeside]}>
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
  state: { paddingVertical: 24, gap: 6 },
  stateTitle: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line },
  stateBody: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  stateAction: { alignSelf: 'flex-start', marginTop: 10 },
  // Over the foot of the list, clear of the privacy line: it takes no room when nothing shows.
  toast: { marginTop: -60, minHeight: 60, justifyContent: 'flex-end', paddingBottom: 12 },
  toastWide: { alignSelf: 'stretch' },
  foot: { borderTopWidth: 1, paddingTop: 12 },
  footBeside: { paddingBottom: 16 },
  privacy: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, textAlign: 'center' },
});
