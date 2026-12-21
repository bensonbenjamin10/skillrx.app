import type { PublicPathPreview } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { RxMark, Skeleton } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { Emphasised } from './Emphasised';
import { PlanCard } from './PlanCard';

const SLOTS = [
  { title: 'When you finish', body: 'One date, from your exam and your time' },
  { title: 'Tonight’s first note', body: 'Free, a short first note' },
  { title: 'What comes next', body: 'Your next notes, day by day' },
] as const;

interface Props {
  /** 1: before she answers; 2: the finish line only; 3: her whole plan (OP12-OP16). */
  step: 1 | 2 | 3;
  plan: PublicPathPreview | null;
  stale?: boolean;
  onUseMinutes?: (minutes: number) => void;
}

/**
 * The web's dark panel in the opening (boards OP12-OP16). Before she answers it names what will appear there, never
 * another doctor's plan; at step 2 it shows the finish line and keeps the rest's places; from step 3 it holds her plan.
 */
export function PlanAside({ step, plan, stale, onUseMinutes }: Props) {
  const slots = (from: number, label: string | null) => (
    <View>
      {SLOTS.slice(from).map((s) => (
        <View key={s.title} style={styles.slot}>
          <View style={styles.icon}><View style={styles.dot} /></View>
          <View style={styles.flex}>
            <Text style={styles.slotTitle}>{s.title}</Text>
            <Text style={styles.slotBody}>{label ?? s.body}</Text>
          </View>
        </View>
      ))}
    </View>
  );
  return (
    <View style={styles.panel}>
      <View style={styles.brand}>
        <RxMark size={32} />
        <Text style={styles.name}>SkillRx</Text>
      </View>
      {step === 1 || !plan ? (
        <View style={styles.body}>
          <Text style={styles.kicker}>Your plan will show</Text>
          {step === 1 ? slots(0, null) : <Skeleton bones={[{ h: 20, w: '80%' }, { h: 20, w: '60%' }]} tint={color.sessionChip} label="Making your plan" />}
        </View>
      ) : step === 2 ? (
        <View style={[styles.body, stale && styles.stale]}>
          <Text style={styles.kicker}>Your plan</Text>
          {plan.finish ? <Emphasised line={plan.finish.line} style={[styles.finish, plan.finish.after && styles.late]} /> : <Text style={styles.slotBody}>{plan.live.line}</Text>}
          {slots(1, 'At step 3')}
        </View>
      ) : (
        <View style={styles.body}>
          <PlanCard plan={plan} bare stale={stale} onUseMinutes={onUseMinutes} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, backgroundColor: color.ink, paddingVertical: space.xxxl + space.sm, paddingHorizontal: space.xxxl + space.lg },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  name: { color: color.onAccent, fontFamily: font.headingBold, fontSize: type.lead.size },
  body: { marginTop: space.xxxl, gap: space.md },
  stale: { opacity: 0.6 },
  kicker: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.asideActive, paddingBottom: space.sm, borderBottomWidth: 1, borderBottomColor: color.sessionLine },
  finish: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.onAccent },
  late: { color: color.lateText },
  slot: { flexDirection: 'row', alignItems: 'center', gap: space.lg, paddingVertical: space.lg, borderBottomWidth: 1, borderBottomColor: color.sessionLine },
  icon: { width: 40, height: 40, borderRadius: radius.md, borderWidth: 1, borderColor: color.asideLine, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.asideActive },
  flex: { flex: 1 },
  slotTitle: { fontFamily: font.uiSemibold, fontSize: type.body.size, color: color.onAccent },
  slotBody: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.asideText },
});
