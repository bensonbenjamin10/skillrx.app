import styles from './PlannerFields.module.css';

interface Props {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  /** Takes the whole row where the fields stand two by two. */
  wide?: boolean;
  onChange: (value: string) => void;
}

/** One answer on ink: a native select, so the keyboard, a screen reader and a phone's own picker all work. */
export function PlannerSelect({ label, value, options, wide = false, onChange }: Props) {
  return (
    <label className={wide ? styles.wide : styles.label}>
      {label}
      <span className={styles.control}>
        <select className={styles.select} value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <svg width="14" height="9" viewBox="0 0 14 9" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M1 1l6 6 6-6" /></svg>
      </span>
    </label>
  );
}
