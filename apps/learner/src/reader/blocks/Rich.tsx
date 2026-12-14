import type { Span } from '@skillrx/contracts';
import { font } from '@skillrx/tokens';
import { useId } from 'react';
import { Animated, Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';
import type { PartAnchor } from '../rx/anchor';
import { cutSpans } from '../rx/noteMarks';
import { RxMarked } from '../rx/RxMarked';
import { useAnchorProps, usePartKept, usePartMarks } from '../rx/select';
import { useMarkLines } from '../rx/useMarkLines';
import { ConceptLinkSpan } from '../concepts/ConceptLinkSpan';
import { linkPieces } from '../concepts/linkPieces';
import { useLitText } from '../concepts/litText';
import { useReaderTheme } from '../theme';
import { useListenLine } from '../listen/line';
import { cutFound, useFindWords } from './findWords';
import { PlayLinkSpan } from './PlayLinkSpan';

/**
 * Rich text: bold, italic, concept and play runs. A concept run is a link to its peek (R1-20, `ConceptLinkSpan`), or
 * plain text where its home is not live. A play run plays part of a video. `serif` is note prose (Source Serif), otherwise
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
  // Runs are drawn in order; a mark or kept words can cut a link, and only its first piece is named and its last dotted.
  const links = linkPieces(spans);
  const rid = useId();
  // In the apps a link takes the touch from its part: a long press on it still selects the part for Ask Rx.
  const hold = (part as TextProps | null)?.onLongPress;
  const run = (s: Span, key: string | number) => {
    const piece = links.next(s.text);
    if (s.play) return <PlayLinkSpan key={key} text={s.text} link={s.play} style={[spanStyle as object]} />;
    const look = [spanStyle, s.bold && { fontFamily: serif ? font.noteSemibold : font.uiSemibold }, s.italic && { fontStyle: 'italic' as const }];
    return s.concept ? <ConceptLinkSpan key={key} text={s.text} slug={s.concept} style={look} piece={piece} at={`${rid}:${piece?.index ?? 0}`} onLongPress={hold} /> : <Text key={key} style={look}>{s.text}</Text>;
  };
  const pieces = marks.length === 0 && kept.length === 0 ? null : cutSpans(spans, marks, kept);
  // Searched words (Search's pane only): drawn where no mark cuts the runs.
  const found = useFindWords(spans);
  // The apps place each mark's number by this text's lines; the runs are its first characters.
  const lined = useMarkLines(pieces);
  // The block a concept link opened the note at: its words carry the link's tint for a moment.
  const lit = useLitText();
  // The reading line (Listen): the sentence being said, tinted behind its words; a whole part where it has no range.
  const heard = useListenLine(anchor);
  const heardCut = Array.isArray(heard) && pieces === null && !found ? cutFound(spans, [heard]) : null;
  const tinted =
    heardCut?.map((p, i) => (p.found ? <Text key={i} style={{ backgroundColor: t.listenLine }}>{p.spans.map(run)}</Text> : p.spans.map((s, j) => run(s, `${i}.${j}`)))) ?? null;
  const drawn =
    tinted ?? (pieces === null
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
        ));
  const runs = heard && !tinted ? <Text style={{ backgroundColor: t.listenLine }}>{drawn}</Text> : drawn;
  const words = lit ? <Animated.Text style={{ backgroundColor: lit }}>{runs}</Animated.Text> : runs;
  return (
    <Text style={style} ref={lined?.ref as never} onTextLayout={lined?.onTextLayout}>
      {part ? <Text {...part}>{words}</Text> : words}
      {children}
    </Text>
  );
}
