import { Text } from 'react-native';
import type { PartAnchor } from './anchor';
import { cutSpans } from './noteMarks';
import { RxMarked } from './RxMarked';
import { useAnchorProps, usePartMarks } from './select';

/**
 * A plain run of a note's text that Ask Rx can be asked about (a heading, an algorithm's step): inside a `Text`, in its
 * style. Where Rx marked words of it, they are drawn as its mark.
 */
export function Anchored({ anchor, text }: { anchor: PartAnchor; text: string }) {
  const part = useAnchorProps(anchor, text);
  const marks = usePartMarks(anchor);
  if (marks.length === 0) return <Text {...part}>{text}</Text>;
  return (
    <Text {...part}>
      {cutSpans([{ text }], marks).map((p, i) => (p.marks.length > 0 ? <RxMarked key={i} marks={p.marks} starts={p.starts} text={p.text}>{p.text}</RxMarked> : <Text key={i}>{p.text}</Text>))}
    </Text>
  );
}
