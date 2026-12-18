'use client';

import { useState } from 'react';
import styles from './PlanCard.module.css';
import ui from './ui.module.css';
import { WaitForm } from './WaitForm';
import wait from './WaitForm.module.css';

interface Props {
  name: string;
  short: string;
  open: string;
  onOpen: () => void;
  /** The specialty's id when "Tell me when it opens" is switched on (ADR-0022); null while it is off. */
  waitFor: string | null;
}

/**
 * A specialty with no live notes (boards SoonWeb, SoonPhone): no plan is laid out over notes that do not exist. With
 * the waitlist switched on, "Tell me when it opens" leads and the open specialty is the quiet way on (boards Wait*);
 * while it is off, the open specialty is the one button.
 */
export function PlanSoon({ name, short, open, onOpen, waitFor }: Props) {
  const [asking, setAsking] = useState(false);
  const panel = (
    <div className={styles.soon} role="status">
      <p className={styles.soonTitle}>{name} isn’t open yet.</p>
      <p className={styles.soonLine}>A plan needs live notes to lay out, and no {short} notes are live. {open} is open now.</p>
    </div>
  );
  if (waitFor && asking) return <WaitForm specialtyId={waitFor} name={name} open={open} soon={panel} onOpen={onOpen} />;
  if (waitFor)
    return (
      <>
        {panel}
        <div className={ui.btnRow}>
          <button type="button" className={ui.btnPrimary} onClick={() => setAsking(true)}>Tell me when it opens</button>
        </div>
        <button type="button" className={wait.linkCentre} onClick={onOpen}>Plan {open} instead</button>
      </>
    );
  return (
    <>
      {panel}
      <div className={ui.btnRow}>
        <button type="button" className={ui.btnPrimary} onClick={onOpen}>Plan {open} instead</button>
      </div>
    </>
  );
}
