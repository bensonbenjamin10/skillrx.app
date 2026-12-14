'use client';

import { SUPPORT_EMAIL } from '@skillrx/contracts';
import { useEffect, useRef, useState } from 'react';
import { sitePaths } from '../config';
import { sendWait } from '../waitlist/client';
import { indianMobile, type WaitReply } from '../waitlist/reply';
import { PhoneField } from './PhoneField';
import styles from './WaitForm.module.css';
import ui from './ui.module.css';

/**
 * Take my number off (boards Wait*, states 7 to 9; ADR-0022): the number comes off every list, the same words whether
 * it was listed or not, and no message is sent. Its own cap (30 a day per network), so leaving is never blocked by
 * joining; when that cap is reached, the support address takes it off by hand.
 */
export function TakeOffForm() {
  const [typed, setTyped] = useState('');
  const [bad, setBad] = useState(false);
  const [sending, setSending] = useState(false);
  const [reply, setReply] = useState<WaitReply | null>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reply) panelRef.current?.focus();
  }, [reply]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    const phone = indianMobile(typed);
    setBad(!phone);
    if (!phone) return phoneRef.current?.focus();
    setSending(true);
    const r = await sendWait('/waitlist/leave', { phone });
    setSending(false);
    if (r.kind === 'invalid') {
      setBad(true);
      return phoneRef.current?.focus();
    }
    setReply(r);
  }

  const back = <a className={styles.linkCentre} href={sitePaths.home}>Back to SkillRx</a>;
  if (reply?.kind === 'left' || reply?.kind === 'listed')
    return (
      <>
        <div ref={panelRef} tabIndex={-1} role="status" className={styles.done}>
          <p className={styles.title}>Your number is off the list.</p>
          <p className={styles.line}>We won’t message it about an opening.</p>
        </div>
        {back}
      </>
    );
  if (reply)
    return (
      <>
        <div ref={panelRef} tabIndex={-1} role="status" className={styles.warn}>
          <p className={styles.title}>{reply.kind === 'unavailable' ? 'That didn’t go through.' : 'Too many from your network today.'}</p>
          <p className={styles.line}>Write to {SUPPORT_EMAIL} with the number and we’ll take it off.</p>
        </div>
        {back}
      </>
    );
  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <PhoneField id="off-phone" label="WhatsApp number" value={typed} bad={bad} inputRef={phoneRef} onChange={setTyped} />
      <div className={styles.send}>
        <button type="submit" className={ui.btnPrimary} aria-disabled={sending}>Take it off</button>
      </div>
    </form>
  );
}
