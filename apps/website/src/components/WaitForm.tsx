'use client';

import { SUPPORT_EMAIL } from '@skillrx/contracts';
import { useEffect, useRef, useState } from 'react';
import { sitePaths } from '../config';
import { sendWait } from '../waitlist/client';
import { consentLine, indianMobile, lastFive, TAKE_OFF_PATH, type WaitReply } from '../waitlist/reply';
import { PhoneField } from './PhoneField';
import ui from './ui.module.css';
import styles from './WaitForm.module.css';

interface Props {
  specialtyId: string;
  /** "General Surgery" */
  name: string;
  /** The specialty that is open, for the way on ("Plan General Medicine instead"). */
  open: string;
  /** The "not open yet" panel, shown above the form until there is an answer. */
  soon: React.ReactNode;
  onOpen: () => void;
}

/**
 * "Tell me when it opens", after its button (boards WaitWeb and sizes, states 1 to 6; ADR-0022). Nothing is ticked
 * for the visitor: the button checks the number and the tick, says each problem under its own field and moves focus
 * to the first. The answer reads the same whether the number was new or already listed, and shows only its last five
 * digits. The caps show only their amber panel. The way on to the open specialty stays under every state.
 */
export function WaitForm({ specialtyId, name, open, soon, onOpen }: Props) {
  const [typed, setTyped] = useState('');
  const [ticked, setTicked] = useState(false);
  const [bad, setBad] = useState({ phone: false, tick: false });
  const [sending, setSending] = useState(false);
  const [answer, setAnswer] = useState<{ reply: WaitReply; phone: string } | null>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const tickRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => phoneRef.current?.focus(), []);
  useEffect(() => {
    if (answer) panelRef.current?.focus();
  }, [answer]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    const phone = indianMobile(typed);
    const next = { phone: !phone, tick: !ticked };
    setBad(next);
    if (!phone || !ticked) {
      (next.phone ? phoneRef : tickRef).current?.focus();
      return;
    }
    setSending(true);
    const reply = await sendWait('/waitlist', { phone, specialtyId, consent: true });
    setSending(false);
    if (reply.kind === 'invalid') {
      setBad({ phone: true, tick: false });
      phoneRef.current?.focus();
      return;
    }
    setAnswer({ reply, phone });
  }

  const way = (
    <button type="button" className={styles.linkCentre} onClick={onOpen}>
      Plan {open} instead
    </button>
  );
  if (answer)
    return (
      <>
        {answerPanel(answer.reply, answer.phone, name, open, panelRef)}
        {answer.reply.kind === 'unavailable' && (
          <button type="button" className={styles.linkStart} onClick={() => setAnswer(null)}>Try again</button>
        )}
        {way}
      </>
    );
  return (
    <>
      {soon}
      <form className={styles.form} onSubmit={submit} noValidate>
        <PhoneField id="wait-phone" label="Your WhatsApp number" value={typed} bad={bad.phone} inputRef={phoneRef} onChange={setTyped} />
        <label className={styles.tick}>
          <input
            ref={tickRef}
            type="checkbox"
            className={bad.tick ? styles.checkBad : styles.check}
            checked={ticked}
            aria-invalid={bad.tick}
            aria-describedby={bad.tick ? 'wait-tick-bad' : undefined}
            onChange={(e) => setTicked(e.target.checked)}
          />
          <span className={styles.tickText}>{consentLine(name)}</span>
        </label>
        {bad.tick && (
          <span id="wait-tick-bad" className={styles.badTick}>Tick the box to get the message.</span>
        )}
        <div className={styles.send}>
          <button type="submit" className={ui.btnPrimary} aria-disabled={sending}>Tell me when it opens</button>
        </div>
        <p className={styles.note}>
          Used for nothing else and not linked to an account. We delete it a week after the message, or 18 months after you
          last asked. Questions: {SUPPORT_EMAIL} · <a className={styles.noteLink} href={sitePaths.privacy}>Privacy</a>
        </p>
      </form>
      {way}
    </>
  );
}

function answerPanel(reply: WaitReply, phone: string, name: string, open: string, ref: React.RefObject<HTMLDivElement | null>) {
  if (reply.kind === 'listed' || reply.kind === 'left')
    return (
      <div ref={ref} tabIndex={-1} role="status" className={styles.done}>
        <p className={styles.title}>You’re on the list.</p>
        <p className={styles.line}>When {name} opens, we’ll send one WhatsApp message to the number ending {lastFive(phone)}.</p>
        <a className={styles.linkStart} href={TAKE_OFF_PATH}>Take my number off</a>
      </div>
    );
  const [title, line] =
    reply.kind === 'busy'
      ? ['Too many from your network today.', `Please try again tomorrow. ${open} is open now.`]
      : reply.kind === 'full'
        ? ['The list is full for today.', `Please try again tomorrow. ${open} is open now.`]
        : ['That didn’t go through.', `Nothing was saved. Please try again in a moment. ${open} is open now.`];
  return (
    <div ref={ref} tabIndex={-1} role="status" className={styles.warn}>
      <p className={styles.title}>{title}</p>
      <p className={styles.line}>{line}</p>
    </div>
  );
}
