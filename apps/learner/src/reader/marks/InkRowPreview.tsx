import { font, type } from '@skillrx/tokens';
import { readerColumnIsPhone } from '@skillrx/ui';
import { useCallback, useEffect, useMemo } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { InkPreview } from '../ink/InkPreview';
import { usePenLines } from '../ink/pen/usePenLines';
import { DIMMED_OPACITY } from '../ink/paint';
import { asWritten } from '../ink/preview';
import { useInkHere } from '../ink/useInkHere';
import { useReaderTheme } from '../theme';
import { EARLIER, inkSaid } from './inkCrop';
import { InkCrop } from './InkCrop';
import { inkRowView } from './inkRowView';
import { pageRuns } from './pageRuns';
import { PictureCrop } from './PictureCrop';
import { useInkMarksHere } from './useInkMarks';

/** The tallest her ink stands in a row with no words to crop (a list, a table, a block the note no longer has). */
const ROW_INK_MAX = 64;
const WEB = Platform.OS === 'web';

interface Props {
  block: string;
  changed: boolean;
  margin?: boolean;
  /** The row's heading, for what a screen reader hears. */
  heading: string;
  /** Paint the ink and load a picture: the row is near the list's view (My marks may list many rows). */
  draw: boolean;
  /** What a screen reader hears for the row once its words are laid out ("Your ink on: two separate blood cultures"). */
  onSaid: (said: string | null) => void;
}

/**
 * Her ink on one block in its My marks row (R1-170; R1-178, D-88, boards MarksInkTablet, MarksInkPhone, MarksInkWeb):
 * on a paragraph, a crop of the page, its words with her ink on them (`InkCrop`); a margin note, the paragraph's first
 * lines with the note beside them; on a picture, the picture cropped round the ink (`PictureCrop`). Which one is
 * `inkRowView`'s choice: words this device would not lay out as she saw them (the reader's own as-written test) show
 * her ink alone, and ink the crop does not draw shows alone under it. Ink written on an earlier version is dimmed, with
 * a line under it that says so. It reads her ink itself (with this visit's strokes), so a stroke redraws the open My
 * marks and not the reader.
 */
export function InkRowPreview({ block, changed, margin = false, heading, draw, onSaid }: Props) {
  const t = useReaderTheme();
  const ink = useInkMarksHere();
  const here = useInkHere();
  const lines = usePenLines(ink?.source.lines ?? null, ink?.source.pen);
  const ratios = ink?.ratios;
  const b = ink?.blocks.get(block);
  const mine = useMemo(() => (lines ?? []).filter((l) => l.block === block && !!l.side === margin), [lines, block, margin]);
  const view = useMemo(() => inkRowView(mine, b, margin, here, readerColumnIsPhone), [mine, b, margin, here]);
  const pageRef = ink?.pageRef;
  const missed = ink?.missed;
  const runs = useMemo(() => (view?.kind === 'crop' && b && pageRef && missed ? pageRuns(view.spans, { web: WEB, missed, pageRef: pageRef(b) }) : null), [view, b, pageRef, missed]);
  const rest = useMemo(() => (view?.rest.length ? asWritten(view.rest, ratios) : []), [view, ratios]);
  const kind = view?.kind === 'picture' ? 'picture' : margin ? 'margin' : 'words';
  const said = useCallback((words: string) => onSaid(inkSaid({ kind, words }, heading, changed)), [onSaid, kind, heading, changed]);
  // A row that is not a crop or a picture is read out by its heading: nothing it said before stays (review L6).
  const shows = view?.kind ?? null;
  useEffect(() => {
    if (shows !== 'crop' && shows !== 'picture') onSaid(null);
  }, [shows, onSaid]);
  // The line under changed ink speaks of "this paragraph": only where the block is still in the note to open.
  const earlier = changed && !!b ? <Text style={[styles.earlier, { color: t.muted }]}>{EARLIER}</Text> : null;
  const alone = rest.length ? <InkPreview lines={rest} maxHeight={ROW_INK_MAX} opacity={changed ? DIMMED_OPACITY : undefined} /> : null;
  if (view?.kind === 'picture')
    return (
      <View style={styles.stack}>
        <PictureCrop block={view.block} lines={view.lines} dimmed={changed} draw={draw} onWords={said} />
        {alone}
        {earlier}
      </View>
    );
  if (view?.kind === 'crop' && runs)
    return (
      <View style={styles.stack}>
        <InkCrop runs={runs} page={view.page} asPage={view.asPage} strokes={view.strokes} margin={margin} dimmed={changed} draw={draw} onWords={said} />
        {alone}
        {earlier}
      </View>
    );
  return alone;
}

const styles = StyleSheet.create({
  stack: { alignSelf: 'stretch', gap: 8 },
  earlier: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
