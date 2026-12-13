import { color, font, radius, space, type } from '@skillrx/tokens';
import { RxMark } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { lastWordsTogether } from '../../today/labels';

/**
 * Rx's sentence under a question (boards PlanAsk*): the Rx mark and the server's line on a white card. While the
 * first answer is on its way, two quiet shapes stand where the words will be (board "Rx is working"); later answers
 * replace the words in place. The line is announced politely as it changes.
 */
export function RxBox({ text, working }: { text: string | null; working: boolean }) {
  return (
    <View style={styles.box}>
      <RxMark size={24} />
      <View style={styles.fill} accessibilityLiveRegion="polite" aria-live="polite">
        {text ? (
          <Text style={styles.text}>{lastWordsTogether(text)}</Text>
        ) : working ? (
          <View accessibilityLabel="Rx is working out your weeks" style={styles.bones}>
            <View style={[styles.bone, { width: '90%' }]} />
            <View style={[styles.bone, { width: '60%' }]} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start', padding: space.lg, minHeight: 64, borderRadius: radius.card, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  fill: { flex: 1 },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  bones: { gap: space.sm, paddingTop: 4 },
  bone: { height: 12, borderRadius: radius.xs, backgroundColor: color.skeleton },
});
