import { radius } from '@skillrx/tokens';
import { useFontScale, useReaderLayout } from '@skillrx/ui';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, type TextProps } from 'react-native';
import { fitInk, inkExtent, type PlacedLine } from '../ink/engine';
import { InkPainter } from '../ink/InkPainter';
import { DIMMED_OPACITY, paintLines } from '../ink/paint';
import { useReaderTheme } from '../theme';
import { CONTEXT_OPACITY, cropOf, cropX, guessLines, MARGIN_SPLIT, marginCrop, ROW_TEXT, touchedLines, wordsUnder, type PageText } from './inkCrop';
import { PageFade } from './PageFade';
import { runsLength, type PageRun } from './pageRuns';
import { PageWords } from './PageWords';
import { useWordBoxes } from './useWordBoxes';

/** The crop's padding (board: 12 at the sides, 8 above and below), and its fades (18 where lines are cut, 10 at the foot). */
const PAD_X = 12;
const PAD_Y = 8;
const FADE_X = 18;
const FADE_Y = 10;
/** Larger text sizes make the row's words larger too, up to this (the row is a picture; a screen reader hears the words). */
const MOST_SCALE = 1.5;
/** Before the box is measured, the words take the room left of the margin note's share (a margin note row). */
const WORDS_SHARE = `${Math.round((1 - MARGIN_SPLIT) * 100)}%` as const;

interface Props {
  /** The paragraph's runs as the reader draws them (`pageRuns`). */
  runs: readonly PageRun[];
  /** The page as she wrote on it: the words are laid out at this width and size, then drawn smaller. */
  page: PageText;
  /** This device lays the page out as she saw it (`laysOutAsWritten`): the words take the platform's own font scaling. */
  asPage: boolean;
  /** Her ink on the page's px as written (words), or placed beside the column (a margin note). */
  strokes: readonly PlacedLine[];
  margin: boolean;
  /** Written on an earlier version: the ink dimmed, no line faded. */
  dimmed: boolean;
  /** Paint the ink (the row is near the list's view): the words are laid out either way, so the row's height holds. */
  draw: boolean;
  /** The words her ink is on (a margin note: the words beside it), once laid out. */
  onWords: (words: string) => void;
}

/**
 * An ink row as a crop of the page (R1-178, D-88; boards MarksInkTablet, MarksInkPhone, MarksInkWeb): the block's words
 * in the note's serif, laid out at the width and size she wrote at so they break as they did, then drawn at the row's
 * size (14, 13 on a phone) with her ink at the same scale. It shows the lines the ink touches and one faded line of
 * context, at most three; across, the part of the lines her ink is on, faded where the words are cut (review H1). A
 * margin note row is the paragraph's first lines on the left 66% and the note, fitted, on the right 34%. The words are
 * laid out from the first frame, at a guessed line count until measured (review L1).
 */
export function InkCrop({ runs, page, asPage, strokes, margin, dimmed, draw, onWords }: Props) {
  const t = useReaderTheme();
  const phone = useReaderLayout().layoutClass === 'phone';
  const textScale = Math.min(useFontScale(), MOST_SCALE);
  const k = ((phone ? ROW_TEXT.phone : ROW_TEXT.tablet) * textScale) / page.size;
  const [boxW, setBoxW] = useState(0);
  const boxes = useWordBoxes(k, page.line);
  const measured = boxes.lines;
  const pitch = measured?.pitch ?? page.line;
  const count = measured?.count ?? guessLines(runsLength(runs), page);
  const touched = useMemo(() => (margin ? null : touchedLines(strokes, pitch, count)), [margin, strokes, pitch, count]);
  const crop = margin ? marginCrop(count) : cropOf(touched ?? { first: 0, last: 0 }, count);
  const L = pitch * k;
  const boxH = crop.count * L + 2 * PAD_Y;
  const split = boxW * MARGIN_SPLIT;
  const textRoom = boxW > 0 ? (margin ? split - PAD_X : boxW - 2 * PAD_X) : 0;
  const extent = useMemo(() => (margin ? null : inkExtent(strokes)), [margin, strokes]);
  const across = margin || textRoom <= 0 ? { x0: 0, fadeLeft: false, fadeRight: textRoom > 0 && page.width * k > textRoom } : cropX(extent, page.width, textRoom / k, FADE_X / k);
  const words = boxes.words;
  useEffect(() => {
    if (!words || !measured) return;
    onWords(
      margin
        ? words
            .filter((w) => w.line === 0)
            .map((w) => w.text)
            .join(' ')
        : wordsUnder(words, strokes, measured.pitch, measured.count),
    );
  }, [words, measured, margin, strokes, onWords]);
  const ink = useMemo(() => {
    if (!draw || boxW <= 0) return null;
    if (margin) {
      const left = split + 4;
      const fitted = fitInk(strokes, boxW - PAD_X - left, boxH - 2 * PAD_Y);
      return fitted.lines.map((l) => ({ ...l, points: l.points.map((p) => ({ x: p.x + left, y: p.y + PAD_Y })) }));
    }
    // In the words' own clip (review H1): from its left edge, the page's x0 at 0.
    const top = crop.first * pitch;
    return strokes.map((l) => ({ line: l.line, width: l.width * k, points: l.points.map((p) => ({ x: (p.x - across.x0) * k, y: PAD_Y + (p.y - top) * k })) }));
  }, [draw, boxW, margin, split, strokes, boxH, crop.first, pitch, k, across.x0]);
  const onText: TextProps['onLayout'] = (e) => boxes.measure(e.nativeEvent.layout.height);
  const painter = ink ? <InkPainter lines={paintLines(ink, t)} width={Math.ceil(margin ? boxW : textRoom)} height={Math.ceil(boxH)} opacity={dimmed ? DIMMED_OPACITY : undefined} /> : null;
  const room = boxW > 0 ? { width: textRoom } : margin ? { right: WORDS_SHARE } : { right: PAD_X };
  return (
    <View pointerEvents="none" onLayout={(e) => setBoxW(e.nativeEvent.layout.width)} style={[styles.box, { height: boxH, backgroundColor: t.page, borderColor: t.border }]}>
      <View style={[styles.clip, room, { left: PAD_X, top: PAD_Y, height: crop.count * L }]}>
        <View style={[styles.page, { top: -crop.first * L, left: -across.x0 * k, width: page.width, transform: [{ scale: k }] }]}>
          <PageWords runs={runs} page={page} asPage={asPage} textRef={boxes.ref} onLayout={onText} onTextLayout={boxes.onTextLayout} />
        </View>
      </View>
      {crop.context !== null && !dimmed ? <View style={[styles.context, { top: PAD_Y + (crop.context - crop.first) * L, height: L, backgroundColor: t.page }]} /> : null}
      {across.fadeLeft ? <PageFade side="left" color={t.page} style={[styles.fadeX, { left: PAD_X }]} /> : null}
      {across.fadeRight ? <PageFade side="right" color={t.page} style={[styles.fadeX, { left: PAD_X + textRoom - FADE_X }]} /> : null}
      {painter && !margin ? <View style={[styles.clip, { left: PAD_X, top: 0, width: textRoom, height: boxH }]}>{painter}</View> : painter}
      <PageFade side="bottom" color={t.page} style={styles.fadeY} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignSelf: 'stretch', borderWidth: 1, borderRadius: radius.md, overflow: 'hidden' },
  clip: { position: 'absolute', overflow: 'hidden' },
  // Laid out at her width and size, drawn at the row's: scaled from its top left, so its lines stand at `L` apart.
  page: { position: 'absolute', transformOrigin: 'top left' },
  context: { position: 'absolute', left: 0, right: 0, opacity: 1 - CONTEXT_OPACITY },
  fadeX: { position: 'absolute', top: 0, bottom: 0, width: FADE_X },
  fadeY: { position: 'absolute', left: 0, right: 0, bottom: 0, height: FADE_Y },
});
