import { formatMonthYear } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { AnswerBubble } from './AnswerBubble';
import { GoalEditor } from './GoalEditor';
import { toggle, type GoalProps } from './goal';
import { examName, specialtyLabel, timeQuestion } from './labels';
import { MinuteChips } from './MinuteChips';
import { PreviewStrip } from './PreviewStrip';
import { RxSays } from './RxSays';

/** Spine steps 5–7 on the web (board "Onboarding (web)"): a conversation with Rx; any answer can be clicked to change. */
export function GoalChat(p: GoalProps) {
  const { options, profile, editing, setEditing } = p;
  const segment = options.segments.find((s) => s.id === profile.segment);
  const specialty = segment?.hasSpecialty ? specialtyLabel(options, profile) : null;
  const exam = options.exams.find((e) => e.id === profile.examId);
  const month = profile.targetDate ? formatMonthYear(profile.targetDate) : '';
  const degree = options.specialties.find((s) => s.id === profile.specialtyId)?.degree;
  const year = profile.residencyYear ? ` · I'm in ${degree ?? ''} year ${profile.residencyYear}`.replace('  ', ' ') : '';
  const expected =
    profile.targetDateSetBy === 'doctor' ? "You're planning for " : exam?.calendar.kind === 'rolling' ? 'Most doctors book it about then: ' : "Your batch's exam is expected in ";

  return (
    <View style={styles.thread}>
      <RxSays large>{specialty ? 'Which specialty, and what are you aiming for?' : 'What are you aiming for?'}</RxSays>
      <AnswerBubble
        text={[specialty, examName(options, profile.examId)].filter(Boolean).join(' · ')}
        open={editing === 'specialty' || editing === 'exam'}
        onPress={() => setEditing(toggle(editing, specialty ? 'specialty' : 'exam'))}
      />
      {editing === 'specialty' ? (
        <View style={styles.indent}>
          <GoalEditor editing="specialty" options={options} profile={profile} onSpecialty={p.onSpecialty} onExam={p.onExam} onDate={p.onDate} />
          <GoalEditor editing="exam" options={options} profile={profile} onSpecialty={p.onSpecialty} onExam={p.onExam} onDate={p.onDate} />
        </View>
      ) : null}
      {editing === 'exam' ? (
        <View style={styles.indent}>
          <GoalEditor editing="exam" options={options} profile={profile} onSpecialty={p.onSpecialty} onExam={p.onExam} onDate={p.onDate} />
        </View>
      ) : null}
      <RxSays large mark={false}>
        {`Good. ${profile.textbook ?? 'Your textbook'} will be your spine. ${expected}`}
        <Text style={styles.bold}>{month}</Text>
        {profile.targetDateSetBy === 'doctor' ? '.' : '. Shall I plan to that?'}
      </RxSays>
      <AnswerBubble text={`Yes, ${month}${year}`} open={editing === 'date'} onPress={() => setEditing(toggle(editing, 'date'))} />
      {editing === 'date' ? (
        <View style={styles.indent}>
          <GoalEditor editing="date" options={options} profile={profile} onSpecialty={p.onSpecialty} onExam={p.onExam} onDate={p.onDate} />
        </View>
      ) : null}
      <RxSays large mark={false}>{timeQuestion(profile.preview)}</RxSays>
      <View style={[styles.indent, styles.chips]}>
        <MinuteChips options={options.dailyMinutes} value={p.minutes} onChange={p.onMinutes} compact />
      </View>
      {profile.preview && p.minutes ? (
        <View style={styles.indent}>
          <PreviewStrip preview={profile.preview} minutes={p.minutes} wide dim={p.saving} />
        </View>
      ) : null}
      {p.error ? <Text accessibilityRole="alert" style={[styles.indent, styles.error]}>{p.error}</Text> : null}
      <View style={[styles.indent, styles.start]}>
        <Button label={p.starting ? 'Starting…' : 'Read my first topic'} onPress={p.onStart} busy={p.starting} disabled={!p.minutes} />
        <Text style={styles.hint}>Click any answer above to change it</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  thread: { gap: 14 },
  indent: { marginLeft: 48 },
  chips: { marginTop: 6 },
  bold: { fontFamily: font.uiSemibold },
  error: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.danger },
  start: { flexDirection: 'row', alignItems: 'center', gap: space.lg, marginTop: space.md },
  hint: { fontFamily: font.ui, fontSize: type.label.size, color: color.muted },
});
