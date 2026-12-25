import { formatMonthYear, type PublicPathPreview } from '@skillrx/contracts';
import { color, font, numerals, openNotes, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { FOCUSABLE, NO_RING } from '../me/deletion/useFocusOnArrival';
import { useTitleFocus } from '../open/useTitleFocus';
import { CountUp } from './CountUp';
import { Emphasised } from './Emphasised';
import { flagOf } from './flagOf';
import { TonightCard } from './TonightCard';

/** "Use 45 min" outlined in amber on the amber box: never a second primary. */
const ON_LATE = { accent: openNotes.late, surface: 'transparent', text: openNotes.late } as const;

interface Props {
  plan: PublicPathPreview;
  /** "Use 45 min" when she would finish after her exam: re-makes the plan in place. */
  onUseMinutes: (minutes: number) => void;
  /** "Use General Medicine for now", where hers has no notes yet. */
  instead: { name: string; onUse: () => void } | null;
  /** A new answer's plan is on its way: this one stays, quieter. */
  stale?: boolean;
}

/**
 * Her plan before sign-up (ADR-0034, ADR-0042): the days to her exam, the server's finish sentence (amber when it is
 * after the exam, with the time that fits), tonight's free note and the next two. Every word is the server's.
 */
export function PlanCard({ plan, onUseMinutes, instead, stale }: Props) {
  const title = useTitleFocus();
  const { finish, tonight, upNext } = plan;
  const days = plan.preview.daysLeft;
  const exam = flagOf(plan);
  return (
    <View style={stale && styles.stale}>
      {/* What a new time changes is said; the days, counting up, are not. */}
      <View style={styles.big}>
        <CountUp to={days} label={`${days} days`} style={styles.days} />
        <Text style={styles.unit}>{days === 1 ? 'day' : 'days'}</Text>
      </View>
      <Text ref={title} {...FOCUSABLE} accessibilityRole="header" aria-level={1} style={[styles.toExam, NO_RING]}>{exam ? `to ${exam.exam}, ${formatMonthYear(plan.chosen.targetDate)}` : plan.toExam}</Text>
      <View accessibilityLiveRegion="polite">
      {finish && !finish.after ? <Emphasised line={finish.line} style={styles.line} /> : null}
      {finish?.after ? (
        <View style={styles.late}>
          <Emphasised line={finish.line} style={styles.lateText} />
          {finish.fits ? (
            <View style={styles.fits}>
              <Button size="md" variant="secondary" compact colors={ON_LATE} label={`Use ${finish.fits.minutes} min`} onPress={() => onUseMinutes(finish.fits!.minutes)} />
              <Text style={styles.fitsText}>{finish.fits.line}</Text>
            </View>
          ) : null}
        </View>
      ) : null}
      </View>
      {tonight ? <TonightCard note={tonight} /> : <Text style={styles.line}>{plan.live.line}</Text>}
      {instead ? <View style={styles.instead}><Button size="md" variant="secondary" label={`Use ${instead.name} for now`} onPress={instead.onUse} /></View> : null}
      {upNext.length ? (
        <View style={styles.next}>
          {upNext.slice(0, 2).map((n) => (
            <View key={`${n.date}-${n.title}`} style={styles.row}>
              <Text style={styles.day} numberOfLines={1}>{n.day === 'Tonight' ? 'Later' : n.day}</Text>
              <Text style={styles.note} numberOfLines={2}>{n.title}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stale: { opacity: 0.6 },
  big: { flexDirection: 'row', alignItems: 'baseline', gap: space.sm },
  days: { fontFamily: font.headingBold, fontSize: type.count.size, lineHeight: type.count.line, letterSpacing: -2, color: color.ink, ...numerals },
  unit: { fontFamily: font.headingBold, fontSize: type.paneTitle.size, lineHeight: type.paneTitle.line, color: color.ink },
  toExam: { fontFamily: font.heading, fontSize: type.headline.size, lineHeight: type.headline.line, color: color.ink },
  line: { marginTop: 6, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  late: { marginTop: space.sm, paddingVertical: space.md, paddingHorizontal: 14, borderRadius: radius.lg, backgroundColor: openNotes.lateTint, gap: space.sm },
  lateText: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: openNotes.late },
  fits: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  fitsText: { flex: 1, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: openNotes.late },
  instead: { marginTop: space.md },
  next: { marginTop: space.sm },
  row: { flexDirection: 'row', gap: space.md, paddingVertical: 6 },
  day: { minWidth: 56, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.label.line, color: color.muted },
  note: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
});
