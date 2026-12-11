import type { DailyMinutes, OnboardingOptions, PathProfile } from '@skillrx/contracts';
import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GoalEditor, type Editing } from '../onboarding/GoalEditor';
import { GoalRows, type GoalRow } from '../onboarding/GoalRows';
import { toggle } from '../onboarding/goal';
import { examLabel, specialtyLabel } from '../onboarding/labels';
import { MinuteChips } from '../onboarding/MinuteChips';
import { goalLine } from './model';

interface Props {
  options: OnboardingOptions;
  /** The goal shown; null while the server works out a new stage's goal. */
  shown: PathProfile | null;
  minutes: DailyMinutes | null;
  onSpecialty: (id: string) => void;
  onExam: (id: string) => void;
  onDate: (iso: string) => void;
  onMinutes: (m: DailyMinutes) => void;
}

/**
 * "Your goals" (board "Switch"): the main goal with Change, which opens the same rows, choices and daily-time chips as
 * onboarding's goal step. Each change is previewed, not saved.
 */
export function GoalSection({ options, shown, minutes, onSpecialty, onExam, onDate, onMinutes }: Props) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Editing>(null);
  const segment = options.segments.find((s) => s.id === shown?.segment);
  const rows: GoalRow[] = [];
  if (shown && segment?.hasSpecialty)
    rows.push({ key: 'specialty', label: 'Specialty', value: specialtyLabel(options, shown) ?? 'Choose', onChange: () => setEditing(toggle(editing, 'specialty')), open: editing === 'specialty' });
  if (shown) rows.push({ key: 'exam', label: 'Exam', value: examLabel(options, shown), onChange: () => setEditing(toggle(editing, 'exam')), open: editing === 'exam' });

  return (
    <View style={styles.wrap}>
      <Text accessibilityRole="header" style={styles.h3}>Your goals</Text>
      <View style={styles.goal}>
        <View style={styles.fill}>
          <Text style={styles.value}>{shown ? goalLine(options, shown) : '…'}</Text>
          <Text style={styles.sub}>Main goal</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel="Change your main goal" onPress={() => setOpen(!open)} style={styles.change}>
          <Text style={styles.link}>{open ? 'Done' : 'Change'}</Text>
        </Pressable>
      </View>
      {open && shown ? (
        <View style={styles.editor}>
          <GoalRows rows={rows} />
          <GoalEditor editing={editing} options={options} profile={shown} onSpecialty={onSpecialty} onExam={onExam} onDate={onDate} />
          <Text style={styles.label}>Daily time</Text>
          <MinuteChips options={options.dailyMinutes} value={minutes} onChange={onMinutes} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm + 2, marginTop: 6 },
  h3: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.ink },
  goal: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.sm + 2, paddingVertical: space.sm, paddingLeft: 14, paddingRight: space.xs, borderRadius: radius.md, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  fill: { flex: 1 },
  value: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.ink },
  sub: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  change: { minWidth: touchTarget, minHeight: touchTarget, paddingHorizontal: space.sm + 2, alignItems: 'center', justifyContent: 'center' },
  link: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.teal },
  editor: { gap: space.sm },
  label: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted, marginTop: space.xs },
});
