import type { PublicPathPreview } from '@skillrx/contracts';
import { color, font, numerals, radius, space, type } from '@skillrx/tokens';
import { Button, RxMark } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { Emphasised } from './Emphasised';

/** "Use 45 min" outlined in amber on the amber box (OP4b review: one style with step 2's, never a second primary). */
const ON_LATE = { accent: color.lateText, surface: 'transparent', text: color.lateText } as const;

interface Props {
  plan: PublicPathPreview;
  /** The panel on the web draws no card of its own: the ink is the panel's. */
  bare?: boolean;
  /** "Use 45 min" when she would finish after her exam: re-makes the plan in place (OP4b). */
  onUseMinutes?: (minutes: number) => void;
  /** A new answer's plan is on its way: the card stays, quieter. */
  stale?: boolean;
}

/**
 * Her plan before sign-up (boards OP4, OP4b, OP14): days to her exam, the server's finish sentence (amber when it is
 * after the exam, with the time that fits), tonight's free note and the next three. Every word is the server's.
 */
export function PlanCard({ plan, bare, onUseMinutes, stale }: Props) {
  const { finish, tonight, upNext } = plan;
  return (
    <View style={[bare ? null : styles.card, stale && styles.stale]} accessibilityLiveRegion="polite">
      <Text style={styles.kicker}>Your plan</Text>
      <Text style={styles.days} accessibilityLabel={`${plan.preview.daysLeft} days`}>
        {plan.preview.daysLeft}
        <Text style={styles.unit}> days</Text>
      </Text>
      <Text style={styles.toExam}>{plan.toExam}</Text>
      {finish && !finish.after ? <Emphasised line={finish.line} style={styles.finish} /> : null}
      {finish?.after ? (
        <View style={styles.late}>
          <Emphasised line={finish.line} style={styles.lateText} />
          {finish.fits && onUseMinutes ? (
            <View style={styles.fits}>
              <Button size="md" variant="secondary" compact colors={ON_LATE} label={`Use ${finish.fits.minutes} min`} onPress={() => onUseMinutes(finish.fits!.minutes)} style={styles.use} />
              <Text style={styles.fitsText}>{finish.fits.line}</Text>
            </View>
          ) : null}
        </View>
      ) : null}
      {tonight ? (
        <View style={styles.tonight}>
          <RxMark size={28} />
          <View style={styles.flex}>
            <Text style={styles.small}>Free tonight</Text>
            <Text style={styles.title}>{tonight.title}</Text>
            <Text style={styles.minutes}>About {tonight.minutes} min</Text>
          </View>
        </View>
      ) : (
        <Text style={styles.small}>{plan.live.line}</Text>
      )}
      {finish?.after ? (
        <Text style={styles.small}>High-yield topics come first, so the most-asked notes are read before the exam either way.</Text>
      ) : upNext.length ? (
        <View>
          <Text style={styles.then}>Then</Text>
          {upNext.map((n) => (
            <View key={`${n.date}-${n.title}`} style={styles.row}>
              <Text style={styles.day} numberOfLines={1}>{n.day}</Text>
              <Text style={styles.next} numberOfLines={2}>{n.title}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.ink, borderRadius: radius.xxl, padding: space.xl },
  stale: { opacity: 0.6 },
  kicker: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.asideActive },
  days: { marginTop: space.sm, fontFamily: font.headingBold, fontSize: type.hero.size, lineHeight: type.hero.line, color: color.onAccent, ...numerals },
  unit: { fontFamily: font.heading, fontSize: type.title.size },
  toExam: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.asideText },
  finish: { marginTop: space.md, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.onAccent },
  late: { marginTop: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: color.lateEdge, backgroundColor: color.lateTint, gap: space.sm },
  lateText: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.lateText },
  fits: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  use: { alignSelf: 'center' },
  fitsText: { flex: 1, fontFamily: font.ui, fontSize: type.caption.size, color: color.lateText },
  tonight: { marginTop: space.lg, marginBottom: space.lg, flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.md, backgroundColor: color.sessionChip },
  flex: { flex: 1 },
  small: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.asideText },
  title: { fontFamily: font.uiSemibold, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.onAccent },
  minutes: { fontFamily: font.uiSemibold, fontSize: type.caption.size, color: color.asideText, ...numerals },
  then: { fontFamily: font.ui, fontSize: type.caption.size, color: color.asideMuted, paddingBottom: space.sm, borderBottomWidth: 1, borderBottomColor: color.sessionLine },
  row: { flexDirection: 'row', gap: space.lg, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: color.sessionLine },
  day: { width: space.xxxl * 2, fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.asideActive },
  next: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.onAccent },
});
