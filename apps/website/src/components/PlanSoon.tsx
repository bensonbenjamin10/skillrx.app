'use client';

import { useState } from 'react';
import kit from './kit.module.css';
import styles from './PlanSoon.module.css';
import { WaitForm } from './WaitForm';
import wait from './WaitForm.module.css';

interface Props {
  name: string;
  short: string;
  /** A specialty with live notes, for the way on; null when none has. */
  open: string | null;
  onOpen: () => void;
  /** The specialty's id when "Tell me when it opens" is switched on (ADR-0022); null while it is off. */
  waitFor: string | null;
}

/**
 * A specialty with no live notes: no plan is laid out over notes that do not exist. With the waitlist switched on, "Tell
 * me when it opens" leads and the open specialty is the quiet way on; while it is off, the open specialty is the one
 * button.
 */
export function PlanSoon({ name, short, open, onOpen, waitFor }: Props) {
  const [asking, setAsking] = useState(false);
  const panel = (
    <div className={styles.soon} role="status">
      <p className={styles.title}>{name} isn’t open yet.</p>
      <p className={styles.line}>A plan needs live notes to lay out, and no {short} notes are live.{open && ` ${open} is open now.`}</p>
    </div>
  );
  if (waitFor && open && asking) return <WaitForm specialtyId={waitFor} name={name} open={open} soon={panel} onOpen={onOpen} />;
  return (
    <>
      {panel}
      <div className={kit.row}>
        {waitFor && open && <button type="button" className={kit.btn} onClick={() => setAsking(true)}>Tell me when it opens</button>}
        {open && <button type="button" className={waitFor ? wait.linkCentre : kit.btn} onClick={onOpen}>Plan {open} instead</button>}
      </div>
    </>
  );
}
