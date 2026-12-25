import { color, font, openNotes, type } from '@skillrx/tokens';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

export interface Flag {
  exam: string;
  /** "May 2028" */
  month: string;
}

/** The exam she is reading for, pinned to the notes. What it says is in the step too, so a screen reader skips it. */
export function OpenFlag({ exam, month, style }: Flag & { style?: StyleProp<ViewStyle> }) {
  return (
    <View pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.box, style]}>
      <Text allowFontScaling={false} style={styles.exam}>{exam}</Text>
      <Text allowFontScaling={false} style={[styles.exam, styles.month]}>{month}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute', alignItems: 'center', paddingVertical: 7, paddingHorizontal: 14, borderRadius: 12, backgroundColor: color.surface, boxShadow: `0px 6px 18px ${openNotes.shadow}` },
  exam: { fontFamily: font.heading, fontSize: type.body.size, lineHeight: type.label.line, color: color.ink },
  month: { color: openNotes.examMonth },
});
