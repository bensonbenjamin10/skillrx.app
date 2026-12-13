import type { PublicPathPreview } from '@skillrx/contracts';
import type { PlanChoice } from '../data/plan-view';
import styles from './PlanCard.module.css';
import { PlanField } from './PlanField';

const YEARS = [1, 2, 3].map((y) => ({ value: String(y), label: `${y}${y === 1 ? 'st' : y === 2 ? 'nd' : 'rd'} year` }));

interface Props {
  options: PublicPathPreview['options'];
  choice: PlanChoice;
  /** The specialty has no live notes: only the stage and the specialty can change (board "not open yet"). */
  closed: boolean;
  onChange: (next: PlanChoice) => void;
}

/** The plan card's answers (boards Main and SoonWeb): the stage, then the specialty and year where the stage has them, then the minutes. */
export function PlanFields({ options, choice, closed, onChange }: Props) {
  const stage = options.segments.find((s) => s.id === choice.segment);
  return (
    <div className={styles.fields}>
      <PlanField
        id="plan-stage"
        label="I am a"
        value={choice.segment}
        options={options.segments.map((s) => ({ value: s.id, label: s.title }))}
        onChange={(segment) => onChange({ ...choice, segment })}
      />
      {stage?.hasSpecialty && (
        <PlanField
          id="plan-specialty"
          label="Specialty"
          value={choice.specialtyId ?? options.specialties[0]?.id ?? ''}
          options={options.specialties.map((s) => ({ value: s.id, label: s.name }))}
          onChange={(specialtyId) => onChange({ ...choice, specialtyId })}
        />
      )}
      {stage?.hasResidencyYear && (
        <PlanField
          id="plan-year"
          label="Year of residency"
          value={String(choice.residencyYear ?? 1)}
          options={YEARS}
          disabled={closed}
          onChange={(y) => onChange({ ...choice, residencyYear: Number(y) })}
        />
      )}
      <PlanField
        id="plan-minutes"
        label="Each night"
        value={String(choice.minutes)}
        options={options.dailyMinutes.map((m) => ({ value: String(m), label: `${m} minutes` }))}
        disabled={closed}
        onChange={(m) => onChange({ ...choice, minutes: Number(m) })}
      />
    </div>
  );
}
