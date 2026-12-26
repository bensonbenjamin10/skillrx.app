import type { PublicPathPreview } from '@skillrx/contracts';
import type { PlanChoice } from '../../data/plan-view';
import { PlannerSelect } from './PlannerSelect';
import styles from './PlannerFields.module.css';

interface Props {
  options: PublicPathPreview['options'];
  choice: PlanChoice;
  minutes: number;
  onChange: (next: PlanChoice) => void;
  onMinutes: (minutes: number) => void;
}

const YEARS = [{ value: '1', label: '1st year' }, { value: '2', label: '2nd year' }, { value: '3', label: '3rd year' }];
/** "Exit exam", as a choice in a list. */
const named = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);

/** The planner's answers: only those the stage is asked for in the app, in its order. */
export function PlannerFields({ options, choice, minutes, onChange, onMinutes }: Props) {
  const stage = options.segments.find((s) => s.id === choice.segment);
  const exams = options.exams.filter((e) => stage?.examIds.includes(e.id));
  return (
    <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
      <PlannerSelect wide label="I am a" value={choice.segment} options={options.segments.map((s) => ({ value: s.id, label: s.title }))} onChange={(segment) => onChange({ ...choice, segment })} />
      {stage?.hasSpecialty && (
        <PlannerSelect
          wide
          label="Specialty"
          value={choice.specialtyId ?? options.specialties[0]?.id ?? ''}
          options={options.specialties.map((s) => ({ value: s.id, label: s.name }))}
          onChange={(specialtyId) => onChange({ ...choice, specialtyId })}
        />
      )}
      {stage?.hasResidencyYear && (
        <PlannerSelect label="Year of residency" value={String(choice.residencyYear ?? 1)} options={YEARS} onChange={(y) => onChange({ ...choice, residencyYear: Number(y) })} />
      )}
      <PlannerSelect
        wide={!stage?.hasResidencyYear}
        label="Exam"
        value={choice.examId}
        options={exams.map((e) => ({ value: e.id, label: named(e.name) }))}
        onChange={(examId) => onChange({ ...choice, examId })}
      />
      <fieldset className={styles.times}>
        <legend>Reading each day</legend>
        <div className={styles.segments}>
          {options.dailyMinutes.map((m) => (
            <button key={m} type="button" aria-pressed={m === minutes} className={m === minutes ? styles.timeOn : styles.time} onClick={() => onMinutes(m)}>{m} min</button>
          ))}
        </div>
      </fieldset>
    </form>
  );
}
