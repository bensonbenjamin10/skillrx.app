import type { WeeksOptions } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { StatusStrip } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { DaysStep } from './DaysStep';
import { FirstStep } from './FirstStep';
import type { WeekRow } from './flow';
import { MinutesStep } from './MinutesStep';
import { RxBox } from './RxBox';
import type { PlanStart, usePlanFlow } from './usePlanFlow';

interface Props {
  flow: ReturnType<typeof usePlanFlow>;
  options: WeeksOptions;
  grid: WeekRow[];
  onLater: (() => void) | null;
  /** "Tue 15, Wed 16 and Thu 17 Dec": the server's names for the days picked. */
  daysLabel: string | null;
  start: PlanStart;
  line: string | null;
  working: boolean;
  failed: string | null;
  onRetry: () => void;
  onPlans: () => void;
}

const TITLE = { days: 'Which days are different?', minutes: 'How long on those days?', first: 'Anything you want first?' } as const;

const mockLabel = (d: string | null): string | null => {
  if (!d) return null;
  const at = new Date(`${d}T00:00:00Z`);
  return `First mock, ${at.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })}`;
};

/**
 * One of the three questions (boards PlanAsk1Phone, PlanAskPhone, PlanAskFreePhone, PlanAsk3Phone): "Question N of
 * 3", the question, what it is about, its choices, and Rx's sentence on what the answer would do.
 */
export function PlanQuestion({ flow: f, options, grid, onLater, daysLabel, start, line, working, failed, onRetry, onPlans }: Props) {
  const step = f.step === 'final' ? 'first' : f.step;
  const n = step === 'days' ? 1 : step === 'minutes' ? 2 : 3;
  // A cut row's Change says the row's own words under the question (D-67 rule 7).
  const row = start.kind === 'row' ? f.weeks?.yourWeeks?.rows.find((r) => r.from === start.from && r.to === start.to) : null;
  const sub = step === 'minutes' ? (row?.cut ? [row.label, row.value, row.note].filter(Boolean).join(' · ') : (daysLabel ?? row?.label ?? null)) : null;
  const title = step === 'minutes' && f.days.length === 1 ? 'How long on that day?' : TITLE[step];
  return (
    <View style={styles.root}>
      <View style={styles.head}>
        <Text style={styles.count}>{`Question ${n} of 3`}</Text>
        <Text accessibilityRole="header" aria-level={2} style={styles.title}>{title}</Text>
        {sub ? <Text style={styles.sub}>{sub}</Text> : null}
      </View>
      {step === 'days' ? (
        <DaysStep weeks={grid} picked={new Set(f.days)} onToggle={f.toggleDay} dailyMinutes={options.dailyMinutes} firstMock={options.firstMock} firstMockLabel={mockLabel(options.firstMock)} onLater={onLater} />
      ) : step === 'minutes' ? (
        <MinutesStep choices={options.minutes} picked={f.minutes} onPick={f.setMinutes} note={options.note} onPlans={onPlans} />
      ) : (
        <FirstStep options={options} picked={f.first} onPick={f.setFirst} />
      )}
      {failed ? <StatusStrip text={failed} action={{ label: 'Try again', onPress: onRetry }} /> : line || working ? <RxBox text={line} working={working} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.lg },
  head: { gap: space.xs },
  count: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  sub: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
});
