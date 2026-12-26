'use client';

import type { PublicNotes } from '@skillrx/contracts';
import { useDeferredValue, useId, useMemo, useState } from 'react';
import { findNotes } from '../../data/find-notes';
import { PageHead } from '../PageHead';
import ui from '../ui.module.css';
import { NotesPart } from './NotesPart';
import styles from './Notes.module.css';

/** Found in all, a part this short is shown whole. */
const SHOWN_WHEN_FOUND = 40;
const many = (n: number) => `${n.toLocaleString('en-IN')} note${n === 1 ? '' : 's'}`;

/** The search, the subjects, and the list. The whole list is in the page, so it can be read and found without script. */
export function NotesFinder({ all, title, sub }: { all: PublicNotes; title: string; sub: string }) {
  const field = useId();
  const [asked, setAsked] = useState('');
  const [subject, setSubject] = useState<string | null>(null);
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const q = useDeferredValue(asked);
  const parts = useMemo(() => findNotes(all, q, subject), [all, q, subject]);
  const found = parts.reduce((n, p) => n + p.notes.length, 0);
  const subjects = [{ id: null, name: 'All subjects', count: all.subjects.reduce((n, s) => n + s.count, 0) }, ...all.subjects];
  return (
    <>
      <PageHead title={title} sub={sub}>
        <div className={styles.find}>
          <label htmlFor={field}>Find a note</label>
          <input id={field} type="search" autoComplete="off" placeholder="PPH, Widal, cord compression" className={styles.field} value={asked} onChange={(e) => setAsked(e.target.value)} />
          <div role="group" aria-label="Subject" className={styles.subjects}>
            {subjects.map((s) => (
              <button key={s.id} type="button" aria-pressed={s.id === subject} onClick={() => setSubject(s.id)}>{s.name} {s.count.toLocaleString('en-IN')}</button>
            ))}
          </div>
        </div>
        <p aria-live="polite" className={styles.count}>{q.trim() ? `${many(found)} for “${q.trim()}”` : `${many(found)}, with the reading time a resident needs for each`}</p>
      </PageHead>
      <section aria-label="Notes" className={`${ui.wrap} ${styles.list}`}>
        {parts.map((p) => (
          <NotesPart key={p.key} part={p} q={q} whole={open.has(p.key) || (q.trim() !== '' && p.notes.length <= SHOWN_WHEN_FOUND)} onWhole={() => setOpen(new Set([...open, p.key]))} />
        ))}
        {!parts.length && <p className={styles.none}>No note has that name yet. Try a shorter word, or the full name in place of the short one.</p>}
      </section>
    </>
  );
}
