import { Fragment } from 'react';
import type { Run } from '../data/note-cases';

/** A note's words with its bold runs; `mark`: the class that marks them with the highlighter instead. */
export function Runs({ runs, mark }: { runs: readonly Run[]; mark?: string }) {
  return runs.map((r, i) => (r.bold ? mark ? <mark key={i} className={mark}>{r.text}</mark> : <b key={i}>{r.text}</b> : <Fragment key={i}>{r.text}</Fragment>));
}
