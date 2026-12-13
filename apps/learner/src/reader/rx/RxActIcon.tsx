import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

/**
 * The small drawing before an action under Rx's answer (board Rx2AnswerPhone): an eye for "Show me", a question mark
 * for "Check me". Drawn from views, as the app's other icons are. Decorative: the button's label says what it does.
 */
export function RxActIcon({ kind, tint }: { kind: 'eye' | 'question'; tint: string }) {
  return (
    <View style={styles.box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
      {kind === 'eye' ? (
        <View style={[styles.lid, { borderColor: tint }]}>
          <View style={[styles.pupil, { backgroundColor: tint }]} />
        </View>
      ) : (
        <View style={[styles.ring, { borderColor: tint }]}>
          <Text style={[styles.mark, { color: tint }]}>?</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  // A square turned on its corner, its side corners left sharp: an eye's outline.
  lid: { width: 13, height: 13, borderWidth: 1.5, borderTopLeftRadius: 9, borderBottomRightRadius: 9, borderTopRightRadius: 1, borderBottomLeftRadius: 1, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '45deg' }] },
  pupil: { width: 4.5, height: 4.5, borderRadius: 3 },
  ring: { width: 17, height: 17, borderRadius: 9, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  mark: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: 14, textAlign: 'center' },
});
