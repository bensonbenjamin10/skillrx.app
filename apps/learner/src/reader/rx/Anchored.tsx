import { Text } from 'react-native';
import type { PartAnchor } from './anchor';
import { useAnchorProps } from './select';

/** A plain run of a note's text that Ask Rx can be asked about (a heading, an algorithm's step): inside a `Text`, in its style. */
export function Anchored({ anchor, text }: { anchor: PartAnchor; text: string }) {
  return <Text {...useAnchorProps(anchor, text)}>{text}</Text>;
}
