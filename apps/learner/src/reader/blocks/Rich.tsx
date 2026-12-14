import type { Span } from '@skillrx/contracts';
import { font } from '@skillrx/tokens';
import { Text, type StyleProp, type TextStyle } from 'react-native';
import type { PartAnchor } from '../rx/anchor';
import { cutSpans } from '../rx/noteMarks';
import { RxMarked } from '../rx/RxMarked';
import { useAnchorProps, usePartKept, usePartMarks } from '../rx/select';
import { useMarkLines } from '../rx/useMarkLines';
import { useReaderTheme } from '../theme';
import { useFindWords } from './findWords';
import { PlayLinkSpan } from './PlayLinkSpan';

/**
 * Rich text: bold, italic, concept and play runs. A concept is drawn with its quiet underline, as plain text: the peek
 * card it will open is R1-20, and a link that does nothing is worse than none. A play run plays part of a video. `serif` is note prose (Source Serif), otherwise
 * the UI face. `spanStyle` goes on every run (each run is its own element on the web, so a wrap rule must reach it).
 * `anchor`: these runs are a part of the note Ask Rx can be asked about; they are then held in one element of their
 * own, apart from `children` (a page ref is not the note's text). Where Rx marked words of the part, its runs are cut
 * there and the marked ones drawn as Rx's mark (`RxMarked`); words the doctor has kept are drawn on their yellow.
 */
export function Rich({ spans, style, spanStyle, serif, anchor, children }: { spans: readonly Span[]; style?: StyleProp<TextStyle>; spanStyle?: StyleProp<TextStyle>; serif?: boolean; anchor?: PartAnchor; children?: React.ReactNode }) {
  const t = useReaderTheme();
  const part = useAnchorProps(anchor, anchor ? spans.map((s) => s.text).join('') : '');
  const marks = usePartMarks(anchor);
  const kept = usePartKept(anchor);
  const run = (s: Span, key: string | number) =>
    s.play ? (
      <PlayLinkSpan key={key} text={s.text} link={s.play} style={[spanStyle as object]} />
    ) : (
      <Text
        key={key}
        style={[
          spanStyle,
          s.bold && { fontFamily: serif ? font.noteSemibold : font.uiSemibold },
          s.italic && { fontStyle: 'italic' },
          s.concept && { textDecorationLine: 'underline', textDecorationColor: t.tealLine },
        ]}
      >
        {s.text}
      </Text>
    );
  const pieces = marks.length === 0 && kept.length === 0 ? null : cutSpans(spans, marks, kept);
  // Searched words (Search's and Saved's pane only): drawn where no mark cuts the runs.
  const found = useFindWords(spans);
  // The apps place each mark's number by this text's lines; the runs are its first characters.
  const lined = useMarkLines(pieces);
  const runs =
    pieces === null
      ? found
        ? found.map((p, i) => (p.found ? <Text key={i} style={{ backgroundColor: t.keptWash }}>{p.spans.map(run)}</Text> : p.spans.map((s, j) => run(s, `${i}.${j}`))))
        : spans.map(run)
      : pieces.map((p, i) =>
          p.marks.length > 0 ? (
            <RxMarked key={i} marks={p.marks} starts={p.starts} text={p.text} kept={p.kept}>{p.spans.map(run)}</RxMarked>
          ) : p.kept ? (
            <Text key={i} style={{ backgroundColor: t.keptWash }}>{p.spans.map(run)}</Text>
          ) : (
            p.spans.map((s, j) => run(s, `${i}.${j}`))
          ),
        );
  return (
    <Text style={style} ref={lined?.ref as never} onTextLayout={lined?.onTextLayout}>
      {part ? <Text {...part}>{runs}</Text> : runs}
      {children}
    </Text>
  );
}
