import { color, font, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

export interface FieldErrorProps {
  message: string;
  /** `info`: a notice about the field that is not the doctor's mistake ("Sending is slow right now"), in teal. */
  tone?: 'error' | 'info';
}

/** The alert mark's size: 16, beside a 15-pt line. */
const MARK = 16;

/**
 * The one way a field says what is wrong (round 2, A04): a 16-pt alert mark and the message under the control, no
 * fill and no box. Red is on the message only; the control keeps its neutral border. Announced as an alert.
 */
export function FieldError({ message, tone = 'error' }: FieldErrorProps) {
  const tint = tone === 'error' ? color.danger : color.tealText;
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.row}>
      <View style={[styles.mark, { borderColor: tint }]} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text style={[styles.bang, { color: tint }]}>{tone === 'error' ? '!' : 'i'}</Text>
      </View>
      <Text style={[styles.text, { color: tint }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  mark: { width: MARK, height: MARK, borderRadius: MARK / 2, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginTop: 3 },
  bang: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: MARK - 2 },
  text: { flex: 1, fontFamily: font.uiMedium, fontSize: type.label.size, lineHeight: type.label.line },
});
