import type { Span } from '@skillrx/contracts';
import { font, radius } from '@skillrx/tokens';
import { useFontScale, useReaderLayout } from '@skillrx/ui';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View, type TextProps } from 'react-native';
import { fitInk, type PlacedLine } from '../ink/engine';
import { InkPainter } from '../ink/InkPainter';
import { DIMMED_OPACITY, paintLines } from '../ink/paint';
import { useReaderTheme } from '../theme';
import { CONTEXT_OPACITY, cropOf, MARGIN_SPLIT, marginCrop, ROW_TEXT, touchedLines, wordsUnder, type PageText } from './inkCrop';
import { PageFade } from './PageFade';
import { useWordBoxes } from './useWordBoxes';

/** The crop's padding (board: 12 at the sides, 8 above and below), and its fades (18 at the right, 10 at the foot). */
const PAD_X = 12;
const PAD_Y = 8;
const FADE_X = 18;
const FADE_Y = 10;
/** Lines assumed until the words are laid out: enough that the context line after the ink is kept. */
const UNKNOWN_LINES = 1000;
/** Larger text sizes make the row's words larger too, up to this (the row is a picture; a screen reader hears the words). */
const MOST_SCALE = 1.5;

interface Props {
  spans: readonly Span[];
  /** The page as she wrote on it: the words are laid out at this width and size, then drawn smaller. */
  page: PageText;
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
 * context, at most three; long lines fade out at the right. A margin note row is the paragraph's first lines on the
 * left 66% and the note, fitted, on the right 34%.
 */
export function InkCrop({ spans, page, strokes, margin, dimmed, draw, onWords }: Props) {
  const t = useReaderTheme();
  const phone = useReaderLayout().layoutClass === 'phone';
  const textScale = Math.min(useFontScale(), MOST_SCALE);
  const k = ((phone ? ROW_TEXT.phone : ROW_TEXT.tablet) * textScale) / page.size;
  const [boxW, setBoxW] = useState(0);
  const [lineCount, setLineCount] = useState<number | null>(null);
  const boxes = useWordBoxes(k, page.line);
  const count = lineCount ?? UNKNOWN_LINES;
  const crop = margin ? marginCrop(count) : cropOf(touchedLines(strokes, page.line, count) ?? { first: 0, last: 0 }, count);
  const L = page.line * k;
  const boxH = crop.count * L + 2 * PAD_Y;
  const split = boxW * MARGIN_SPLIT;
  const textRoom = margin ? split - PAD_X : boxW - 2 * PAD_X;
  const words = boxes.words;
  useEffect(() => {
    if (!words || lineCount === null) return;
    onWords(
      margin
        ? words
            .filter((w) => w.line === 0)
            .map((w) => w.text)
            .join(' ')
        : wordsUnder(words, strokes, page.line, lineCount),
    );
  }, [words, lineCount, margin, strokes, page.line, onWords]);
  const ink = useMemo(() => {
    if (!draw || boxW <= 0) return null;
    if (margin) {
      const left = split + 4;
      const fitted = fitInk(strokes, boxW - PAD_X - left, boxH - 2 * PAD_Y);
      return { lines: fitted.lines.map((l) => ({ ...l, points: l.points.map((p) => ({ x: p.x + left, y: p.y + PAD_Y })) })) };
    }
    const top = crop.first * page.line;
    return { lines: strokes.map((l) => ({ line: l.line, width: l.width * k, points: l.points.map((p) => ({ x: PAD_X + p.x * k, y: PAD_Y + (p.y - top) * k })) })) };
  }, [draw, boxW, margin, split, strokes, boxH, crop.first, page.line, k]);
  const onText: TextProps['onLayout'] = (e) => {
    setLineCount(Math.max(1, Math.round(e.nativeEvent.layout.height / page.line)));
    boxes.measure();
  };
  return (
    <View pointerEvents="none" onLayout={(e) => setBoxW(e.nativeEvent.layout.width)} style={[styles.box, { height: boxH, backgroundColor: t.page, borderColor: t.border }]}>
      {boxW > 0 ? (
        <>
          <View style={[styles.clip, { left: PAD_X, top: PAD_Y, width: textRoom, height: crop.count * L }]}>
            <View style={[styles.page, { top: -crop.first * L, width: page.width, transform: [{ scale: k }] }]}>
              <Text
                ref={boxes.ref as never}
                allowFontScaling={false}
                onLayout={onText}
                onTextLayout={boxes.onTextLayout}
                style={{ fontFamily: font.note, fontSize: page.size, lineHeight: page.line, color: t.body }}
              >
                {spans.map((s, i) => (
                  <Text key={i} style={[s.bold && { fontFamily: font.noteSemibold }, s.italic && styles.italic]}>
                    {s.text}
                  </Text>
                ))}
              </Text>
            </View>
          </View>
          {crop.context !== null && !dimmed ? <View style={[styles.context, { top: PAD_Y + (crop.context - crop.first) * L, height: L, backgroundColor: t.page }]} /> : null}
          {page.width * k > textRoom ? <PageFade side="right" color={t.page} style={[styles.fadeX, { left: PAD_X + textRoom - FADE_X }]} /> : null}
          {ink ? <InkPainter lines={paintLines(ink.lines, t)} width={Math.ceil(boxW)} height={Math.ceil(boxH)} opacity={dimmed ? DIMMED_OPACITY : undefined} /> : null}
          <PageFade side="bottom" color={t.page} style={styles.fadeY} />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignSelf: 'stretch', borderWidth: 1, borderRadius: radius.md, overflow: 'hidden' },
  clip: { position: 'absolute', overflow: 'hidden' },
  // Laid out at her width and size, drawn at the row's: scaled from its top left, so its lines stand at `L` apart.
  page: { position: 'absolute', left: 0, transformOrigin: 'top left' },
  italic: { fontStyle: 'italic' },
  context: { position: 'absolute', left: 0, right: 0, opacity: 1 - CONTEXT_OPACITY },
  fadeX: { position: 'absolute', top: 0, bottom: 0, width: FADE_X },
  fadeY: { position: 'absolute', left: 0, right: 0, bottom: 0, height: FADE_Y },
});
