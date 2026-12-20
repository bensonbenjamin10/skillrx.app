import { font, type } from '@skillrx/tokens';
import type { Ref } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useReaderTheme } from '../theme';
import type { ViewNode } from '../useReaderActions';

/** In a line of text the dot is centred on the words: the web aligns it, the apps nudge it down from the baseline. */
const IN_LINE = Platform.select<ViewStyle>({ web: { verticalAlign: 'middle' } as ViewStyle, default: { transform: [{ translateY: 3 }] } });

interface Props {
  n: number;
  /** Drawn quietly (an outline): a mark in the note that is not the step Rx is on. */
  hollow?: boolean;
  /** Tapped: Rx shows this mark. Without it the number is only read. */
  onPress?: () => void;
  /** What a screen reader hears when it can be tapped ("Show mark 2 in the note"). */
  label?: string;
  nodeRef?: Ref<ViewNode>;
  /** Not in a line of text (on a ring, beside the note): it sits where it is put, with no nudge onto the words' line. */
  still?: boolean;
  /** 16 across: a number in the note's mark lane. */
  small?: boolean;
}

/**
 * The number of one of Rx's marks: the same number sits in the answer and on the line of the note the words came from
 * (boards Rx2AnswerPhone, Rx2ShowPhone). In a line of an answer it comes first, with a space after it, so the words run
 * on and wrap under it; in the note it stands beside the words (`RxLaneNumbers`). 18 across, with a 44-pt touch target
 * where it can be tapped.
 */
export function RxNumber({ n, hollow, onPress, label, nodeRef, still, small }: Props) {
  const t = useReaderTheme();
  const dot = [styles.dot, small ? styles.small : null, still ? null : IN_LINE, hollow ? { backgroundColor: t.page, borderWidth: 1.5, borderColor: t.teal } : { backgroundColor: t.teal }];
  const number = <Text style={[styles.n, { color: hollow ? t.tealText : t.onAccent }]}>{n}</Text>;
  if (!onPress)
    return (
      <View ref={nodeRef} accessible accessibilityLabel={`Mark ${n}`} style={dot}>
        {number}
      </View>
    );
  return (
    <Pressable ref={nodeRef} accessibilityRole="button" accessibilityLabel={label ?? `Show mark ${n} in the note`} hitSlop={small ? 14 : 13} onPress={onPress} style={({ pressed }) => [dot, pressed && styles.pressed]}>
      {number}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  dot: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  small: { width: 16, height: 16, borderRadius: 8 },
  n: { fontFamily: font.headingBold, fontSize: type.mark.size, lineHeight: type.mark.line },
  pressed: { opacity: 0.7 },
});
