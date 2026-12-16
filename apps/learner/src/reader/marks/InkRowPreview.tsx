import { font, type } from '@skillrx/tokens';
import { useCallback, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { placeLine, placeMargin } from '../ink/engine';
import { InkPreview } from '../ink/InkPreview';
import { usePenLines } from '../ink/pen/usePenLines';
import { DIMMED_OPACITY } from '../ink/paint';
import { asWritten } from '../ink/preview';
import { useReaderTheme } from '../theme';
import { cropFrame, EARLIER, inkSaid, pageText, sameLayout } from './inkCrop';
import { InkCrop } from './InkCrop';
import { PictureCrop } from './PictureCrop';
import { useInkMarksHere } from './useInkMarks';

/** The tallest her ink stands in a row with no words to crop (a list, a table, a block the note no longer has). */
const ROW_INK_MAX = 64;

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
 * lines with the note beside them; on a picture, the picture cropped round the ink (`PictureCrop`). Ink written on an
 * earlier version is dimmed, with a line under it that says so. Elsewhere (a list, a table, a block the note no longer
 * has) her ink alone, as written, fitted to the row. It reads her ink itself (with this visit's strokes), so a stroke
 * redraws the open My marks and not the reader.
 */
export function InkRowPreview({ block, changed, margin = false, heading, draw, onSaid }: Props) {
  const t = useReaderTheme();
  const ink = useInkMarksHere();
  const lines = usePenLines(ink?.source.lines ?? null, ink?.source.pen);
  const ratios = ink?.ratios;
  const b = ink?.blocks.get(block);
  const mine = useMemo(() => (lines ?? []).filter((l) => l.block === block && !!l.side === margin), [lines, block, margin]);
  const view = useMemo(() => {
    if (!mine.length) return null;
    if (b && (b.type === 'image' || b.type === 'labelled-image') && !margin) {
      const box = mine.filter((l) => l.space === 'box');
      return box.length ? ({ kind: 'picture', block: b, lines: box } as const) : null;
    }
    if (b?.type !== 'text') return null;
    const px = margin ? mine : mine.filter((l) => l.space === 'px');
    const frame = cropFrame(px);
    if (!frame) return null;
    const on = margin ? px : sameLayout(px, frame, block);
    const strokes = on.map((l) => (margin ? placeMargin(l, l.frame.width) : placeLine(l, { width: 0, height: 0 })));
    return { kind: 'words', spans: b.content, page: pageText(frame, block), strokes } as const;
  }, [mine, b, margin, block]);
  const placed = useMemo(() => (view ? [] : asWritten(mine, ratios)), [view, mine, ratios]);
  const said = useCallback((words: string) => onSaid(inkSaid({ kind: view?.kind === 'picture' ? 'picture' : margin ? 'margin' : 'words', words }, heading, changed)), [onSaid, view?.kind, margin, heading, changed]);
  // The line under changed ink speaks of "this paragraph": only where the block is still in the note to open.
  const earlier = changed && !!b ? <Text style={[styles.earlier, { color: t.muted }]}>{EARLIER}</Text> : null;
  if (view?.kind === 'picture')
    return (
      <View style={styles.stack}>
        <PictureCrop block={view.block} lines={view.lines} dimmed={changed} draw={draw} onWords={said} />
        {earlier}
      </View>
    );
  if (view)
    return (
      <View style={styles.stack}>
        <InkCrop spans={view.spans} page={view.page} strokes={view.strokes} margin={margin} dimmed={changed} draw={draw} onWords={said} />
        {earlier}
      </View>
    );
  return placed.length ? <InkPreview lines={placed} maxHeight={ROW_INK_MAX} opacity={changed ? DIMMED_OPACITY : undefined} /> : null;
}

const styles = StyleSheet.create({
  stack: { alignSelf: 'stretch', gap: 8 },
  earlier: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
