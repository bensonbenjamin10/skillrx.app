import { color, font, space, type } from '@skillrx/tokens';
import { Button, useLayout } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { GoalEditor } from './GoalEditor';
import { GoalRows, type GoalRow } from './GoalRows';
import { dateNote, HEAVY_DAY, toggle, type GoalProps } from './goal';
import { examLabel, roundsLine, specialtyLabel, timeQuestion } from './labels';
import { MinuteChips } from './MinuteChips';
import { PreviewStrip } from './PreviewStrip';
import { RxSays } from './RxSays';

/** Spine steps 5–7 on phone and tablet (board "Goal"): the goal as editable rows, then the daily time and its preview. */
export function GoalPhone(p: GoalProps) {
  const { options, profile, editing, setEditing } = p;
  const phone = useLayout('chat', true).layoutClass === 'phone';
  const segment = options.segments.find((s) => s.id === profile.segment);
  const rows: GoalRow[] = [];
  if (segment?.hasSpecialty)
    rows.push({ key: 'specialty', label: 'Specialty', value: specialtyLabel(options, profile) ?? 'Choose', onChange: () => setEditing(toggle(editing, 'specialty')), open: editing === 'specialty' });
  rows.push({ key: 'exam', label: 'Exam', value: examLabel(options, profile), onChange: () => setEditing(toggle(editing, 'exam')), open: editing === 'exam' });
  if (profile.textbook) rows.push({ key: 'textbook', label: 'Textbook', value: profile.textbook });

  return (
    <>
      <Text accessibilityRole="header" style={styles.title}>Your goal</Text>
      <GoalRows rows={rows} />
      <GoalEditor editing={editing} options={options} profile={profile} onSpecialty={p.onSpecialty} onExam={p.onExam} onDate={p.onDate} />
      <Text style={styles.note}>{dateNote(profile)}</Text>
      <View style={styles.ask}>
        <RxSays>{timeQuestion(profile.preview)}</RxSays>
      </View>
      <View style={styles.chips}>
        <MinuteChips options={options.dailyMinutes} value={p.minutes} onChange={p.onMinutes} />
      </View>
      {profile.preview && p.minutes ? (
        <>
          <View style={styles.preview}>
            <PreviewStrip preview={profile.preview} minutes={p.minutes} dim={p.saving} />
          </View>
          <Text style={styles.line}>{`${roundsLine(profile.preview)} ${HEAVY_DAY}`}</Text>
        </>
      ) : null}
      <View style={phone ? styles.fill : styles.gap} />
      {p.error ? <Text accessibilityRole="alert" style={styles.error}>{p.error}</Text> : null}
      <View style={styles.actions}>
        <Button label={p.starting ? 'Starting…' : 'Read my first topic'} onPress={p.onStart} busy={p.starting} disabled={!p.minutes} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink, marginTop: 22, marginBottom: space.md },
  note: { marginTop: 6, fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  ask: { marginTop: 22 },
  chips: { marginTop: space.md },
  preview: { marginTop: space.md },
  line: { marginTop: space.sm, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  fill: { flexGrow: 1, minHeight: space.xxl },
  gap: { height: space.xxl },
  error: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.danger, marginBottom: space.sm },
  actions: { marginBottom: space.sm },
});
