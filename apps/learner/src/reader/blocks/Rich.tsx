import type { Span } from '@skillrx/contracts';
import { font } from '@skillrx/tokens';
import { useId } from 'react';
import { Animated, Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';
import type { PartAnchor } from '../rx/anchor';
import { cutSpans } from '../rx/noteMarks';
import { RxMarked } from '../rx/RxMarked';
import { useAnchorProps, usePartKept, usePartMarks, useSelectedWords } from '../rx/select';
import { useMarkLines } from '../rx/useMarkLines';
import { useLassoText } from '../ink/lasso/useLassoText';
import { ConceptLinkSpan } from '../concepts/ConceptLinkSpan';
import { linkPieces } from '../concepts/linkPieces';
import { useLitText } from '../concepts/litText';
import { grown, useTextSize } from '../textSize';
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
 * `line`: where Listen's reading line finds these runs when they are not a part Ask Rx can cut (a case's later steps and
 * reveals, review L8); `lineReveal` for a reveal's runs. The words are drawn at the doctor's text size (Aa).
 */
export function Rich({ spans, style, spanStyle, serif, anchor, line, lineReveal, children }: { spans: readonly Span[]; style?: StyleProp<TextStyle>; spanStyle?: StyleProp<TextStyle>; serif?: boolean; anchor?: PartAnchor; line?: PartAnchor; lineReveal?: boolean; children?: React.ReactNode }) {
  const t = useReaderTheme();
  const { grow } = useTextSize();
  const text = anchor ? spans.map((s) => s.text).join('') : '';
  const part = useAnchorProps(anchor, text);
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
  // With the pen's lasso round the note (the apps, the pen on), the same lines tell it where the words are (R1-169).
  const lined = useLassoText(anchor, text, useMarkLines(pieces));
  // The block a concept link opened the note at: its words carry the link's tint for a moment.
  const lit = useLitText();
  // The reading line (Listen): the sentence being said, tinted behind its words, inside any marks, kept or found words
  // that already cut the runs (review U7); a whole part where it has no range.
  const heard = useListenLine(line ?? anchor, lineReveal);
  // Words the pen's lasso selected: tinted there only, like the reading line (R1-169 review M1).
  const chosen = useSelectedWords(anchor);
  const washes: [[number, number], string][] = [];
  if (chosen) washes.push([chosen.range, chosen.tint]);
  if (Array.isArray(heard)) washes.push([heard, t.listenLine]);
  const wash = (ss: readonly Span[], from: number, key: string, w: number): React.ReactNode[] => {
    const end = from + ss.reduce((n, s) => n + s.text.length, 0);
    const x = washes[w];
    if (!x) return ss.map((s, j) => run(s, `${key}.${j}`));
    const [[a, b], color] = x;
    if (b <= from || a >= end) return wash(ss, from, key, w + 1);
    let at = from;
    return cutFound(ss, [[Math.max(0, a - from), Math.min(end, b) - from]]).map((p, i) => {
      const pf = at;
      at += p.spans.reduce((n, s) => n + s.text.length, 0);
      const inner = wash(p.spans, pf, `${key}w${w}.${i}`, w + 1);
      return p.found ? <Text key={`${key}h${w}.${i}`} style={{ backgroundColor: color }}>{inner}</Text> : inner;
    });
  };
  let off = 0;
  const draw = (ss: readonly Span[], key: string) => {
    const from = off;
    off += ss.reduce((n, s) => n + s.text.length, 0);
    return wash(ss, from, key, 0);
  };
  const drawn =
    pieces === null
      ? found
        ? found.map((p, i) => (p.found ? <Text key={i} style={{ backgroundColor: t.keptWash }}>{draw(p.spans, `${i}`)}</Text> : draw(p.spans, `${i}`)))
        : draw(spans, 'r')
      : pieces.map((p, i) =>
          p.marks.length > 0 ? (
            <RxMarked key={i} marks={p.marks} starts={p.starts} text={p.text} kept={p.kept}>{draw(p.spans, `${i}`)}</RxMarked>
          ) : p.kept ? (
            <Text key={i} style={{ backgroundColor: t.keptWash }}>{draw(p.spans, `${i}`)}</Text>
          ) : (
            draw(p.spans, `${i}`)
          ),
        );
  const runs = heard === 'all' ? <Text style={{ backgroundColor: t.listenLine }}>{drawn}</Text> : drawn;
  const words = lit ? <Animated.Text style={{ backgroundColor: lit }}>{runs}</Animated.Text> : runs;
  return (
    <Text style={grown(style, grow)} ref={lined?.ref as never} onTextLayout={lined?.onTextLayout}>
      {part ? <Text {...part}>{words}</Text> : words}
      {children}
    </Text>
  );
}
