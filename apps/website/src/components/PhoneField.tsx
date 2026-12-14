import type { RefObject } from 'react';
import styles from './WaitForm.module.css';

interface Props {
  id: string;
  label: string;
  value: string;
  bad: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onChange: (v: string) => void;
}

/**
 * An Indian mobile number: "+91" fixed in front, ten digits typed (boards WaitWeb, state 1; take-off, state 7). Its error is
 * tied to the field and read when focus moves there, not announced as an alert as well (design review, a11y spec).
 */
export function PhoneField({ id, label, value, bad, inputRef, onChange }: Props) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
        <span className={styles.srOnly}>, India +91</span>
      </label>
      <span className={bad ? styles.boxBad : styles.box}>
        <span className={styles.prefix} aria-hidden="true">+91</span>
        <input
          ref={inputRef}
          id={id}
          className={styles.input}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="98xxx xxxxx"
          maxLength={20}
          value={value}
          aria-invalid={bad}
          aria-describedby={bad ? `${id}-bad` : undefined}
          onChange={(e) => onChange(e.target.value)}
        />
      </span>
      {bad && (
        <span id={`${id}-bad`} className={styles.bad}>
          Enter the 10-digit mobile number, starting with 6, 7, 8 or 9.
        </span>
      )}
    </div>
  );
}
