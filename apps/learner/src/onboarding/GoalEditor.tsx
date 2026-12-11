import { indiaToday, latestExamDate, type OnboardingOptions, type PathProfile } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { ChoiceCard } from './ChoiceCard';
import { DateStepper } from './DateStepper';
import { dateNote } from './goal';
import { examWhen, specialtyName } from './labels';

export type Editing = 'specialty' | 'exam' | 'date' | null;

interface Props {
  editing: Editing;
  options: OnboardingOptions;
  profile: PathProfile;
  onSpecialty: (id: string) => void;
  onExam: (id: string) => void;
  onDate: (iso: string) => void;
}

/**
 * The open answer's choices, under the answer being changed: specialties with their textbooks, or the exams this
 * stage can aim for with their usual months and the date. Each tap saves; the server fills the usual date.
 */
export function GoalEditor({ editing, options, profile, onSpecialty, onExam, onDate }: Props) {
  if (!editing) return null;
  const segment = options.segments.find((s) => s.id === profile.segment);
  const today = indiaToday(new Date());
  return (
    <View style={styles.panel}>
      {editing === 'specialty'
        ? options.specialties.map((s) => (
            <ChoiceCard key={s.id} title={specialtyName(options, profile, s.id) ?? s.name} subtitle={s.textbook} selected={profile.specialtyId === s.id} onPress={() => onSpecialty(s.id)} />
          ))
        : null}
      {editing === 'exam'
        ? segment?.examIds.map((id) => (
            <ChoiceCard
              key={id}
              title={options.exams.find((e) => e.id === id)?.name ?? id}
              subtitle={examWhen(options, id)}
              selected={profile.examId === id}
              onPress={() => onExam(id)}
            />
          ))
        : null}
      {(editing === 'exam' || editing === 'date') && profile.targetDate ? (
        <>
          <DateStepper value={profile.targetDate} min={today} max={latestExamDate(today)} onChange={onDate} />
          {/* Where the date came from belongs to the exam's own choices (round 2, A12). */}
          <Text style={styles.note}>{dateNote(profile)}</Text>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: space.sm, marginTop: space.md },
  note: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
