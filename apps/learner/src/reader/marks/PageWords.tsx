import { font, type ReaderTheme } from '@skillrx/tokens';
import { Platform, StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';
import { MISSED_DOT_FACE, MISSED_DOT_WEB, PAGE_REF_FACE, PLAY_CHIP_FACE, PLAY_CHIP_WEB } from '../blocks/runText';
import { useTextSize } from '../textSize';
import { useReaderTheme } from '../theme';
import type { PageText } from './inkCrop';
import type { PageRun, RunFace } from './pageRuns';

const WEB = Platform.OS === 'web';

interface Props {
  runs: readonly PageRun[];
  page: PageText;
  /** This device lays the page out as she saw it: the note face at its base size with the platform's own font scaling, as `Prose` sets it (review M3); otherwise her text size times the face, unscaled. */
  asPage: boolean;
  textRef: React.RefObject<unknown>;
  onLayout: TextProps['onLayout'];
  onTextLayout: TextProps['onTextLayout'];
}

/**
 * A paragraph's words as the reader set them (R1-178 review M2): the note face, a play link's chip, a missed concept's
 * dot and the page ref, at the size the page had, so its lines break where hers did. Drawn, never pressed or read: the
 * row is read out by the words under her ink.
 */
export function PageWords({ runs, page, asPage, textRef, onLayout, onTextLayout }: Props) {
  const t = useReaderTheme();
  const { grow } = useTextSize();
  const m = asPage ? grow : page.textScale;
  // As the page is laid out here: the platform scales the words, and the Aa sheet's size is ours to add.
  const face = asPage ? { size: page.base.size * grow, line: page.base.line * grow } : { size: page.size, line: page.line };
  return (
    <Text
      ref={textRef as never}
      allowFontScaling={asPage}
      onLayout={onLayout}
      onTextLayout={onTextLayout}
      style={{ fontFamily: font.note, fontSize: face.size, lineHeight: face.line, color: t.body }}
    >
      {runs.map((r, i) => (
        <Text key={i} allowFontScaling={asPage} style={[looks(r.face, t, m), r.italic && styles.italic]}>
          {r.text}
        </Text>
      ))}
    </Text>
  );
}

/** Each face's look: its own size times `m` (her text size, where the platform does not scale it). */
function looks(f: RunFace, t: ReaderTheme, m: number): TextStyle | object | null {
  switch (f) {
    case 'note':
      return null;
    case 'bold':
      return styles.bold;
    case 'chip':
      return [{ ...PLAY_CHIP_FACE, fontSize: PLAY_CHIP_FACE.fontSize * m, color: t.tealText, backgroundColor: t.tealTint }, WEB ? PLAY_CHIP_WEB : null];
    case 'dot':
      return [WEB ? MISSED_DOT_WEB : MISSED_DOT_FACE, { fontSize: MISSED_DOT_FACE.fontSize * m, color: t.amber }];
    case 'ref':
      return { ...PAGE_REF_FACE, fontSize: PAGE_REF_FACE.fontSize * m, color: t.muted };
  }
}

const styles = StyleSheet.create({
  bold: { fontFamily: font.noteSemibold },
  italic: { fontStyle: 'italic' },
});
