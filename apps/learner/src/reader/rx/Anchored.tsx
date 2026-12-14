import { Text } from 'react-native';
import type { PartAnchor } from './anchor';
import { cutSpans } from './noteMarks';
import { RxMarked } from './RxMarked';
import { useAnchorProps, usePartKept, usePartMarks } from './select';
import { useReaderTheme } from '../theme';
import { useListenLine } from '../listen/line';

/**
 * A plain run of a note's text that Ask Rx can be asked about (a heading, an algorithm's step): inside a `Text`, in its
 * style. Where Rx marked words of it, they are drawn as its mark; words the doctor has kept, on their yellow. While
 * Listen reads it, the reading line is drawn instead (a heading or a step is said in a breath).
 */
export function Anchored({ anchor, text }: { anchor: PartAnchor; text: string }) {
  const part = useAnchorProps(anchor, text);
  const marks = usePartMarks(anchor);
  const kept = usePartKept(anchor);
  const t = useReaderTheme();
  // Listen's reading line on a heading or a step (review U7): the words said, or the whole run.
  const heard = useListenLine(anchor);
  if (heard) {
    const [a, b] = heard === 'all' ? [0, text.length] : heard;
    const tint = { backgroundColor: t.listenLine };
    return (
      <Text {...part}>
        {text.slice(0, a)}
        <Text style={tint}>{text.slice(a, b)}</Text>
        {text.slice(b)}
      </Text>
    );
  }
  if (marks.length === 0 && kept.length === 0) return <Text {...part}>{text}</Text>;
  return (
    <Text {...part}>
      {cutSpans([{ text }], marks, kept).map((p, i) =>
        p.marks.length > 0 ? (
          <RxMarked key={i} marks={p.marks} starts={p.starts} text={p.text} kept={p.kept}>{p.text}</RxMarked>
        ) : (
          <Text key={i} style={p.kept ? { backgroundColor: t.keptWash } : null}>{p.text}</Text>
        ),
      )}
    </Text>
  );
}
