import { color, font, radius, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

const POINTS = [
  'The AI app acts as you, an admin, and only through SkillRx’s own admin routes.',
  'It shows you a preview of every change. Nothing is saved until you confirm.',
  'A withdrawal needs a code only you can see on the card.',
  'You can disconnect it here at any time.',
] as const;

/** The dark side panel on web: what connecting an AI app means, in four lines. */
export function ConnectAside() {
  return (
    <View style={styles.panel}>
      <View style={styles.brand}>
        <View style={styles.mark}><Text style={styles.markText}>Rx</Text></View>
        <Text style={styles.name}>SkillRx admin</Text>
      </View>
      <View style={styles.intro}>
        <Text accessibilityRole="header" style={styles.title}>Run SkillRx from Claude or ChatGPT.</Text>
        <Text style={styles.lede}>Import notes, sign them off and check the catalogue by asking, with a card for every step.</Text>
      </View>
      <View style={styles.points}>
        {POINTS.map((p) => (
          <View key={p} style={styles.point}>
            <View style={styles.dot} />
            <Text style={styles.pointText}>{p}</Text>
          </View>
        ))}
      </View>
      <View style={styles.fill} />
      <View style={styles.note}>
        <Text style={styles.noteText}>Learners never see a draft. A note reaches them only after a doctor signs it off.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, backgroundColor: color.ink, paddingVertical: 40, paddingHorizontal: 48, gap: 28 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 36, height: 36, borderRadius: 11, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  markText: { color: color.onAccent, fontFamily: font.headingBold, fontSize: type.caption.size },
  name: { color: color.onAccent, fontFamily: font.headingBold, fontSize: type.lead.size },
  intro: { gap: space.md, marginTop: space.xxl },
  title: { color: color.onAccent, fontFamily: font.heading, fontSize: type.display.size, lineHeight: type.display.line },
  lede: { color: color.asideText, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line },
  points: { gap: space.lg },
  point: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.asideActive, marginTop: 7 },
  pointText: { flex: 1, color: color.asideText, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  fill: { flex: 1 },
  note: { borderRadius: radius.lg, borderWidth: 1, borderColor: color.asideLine, padding: space.lg },
  noteText: { color: color.asideMuted, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
