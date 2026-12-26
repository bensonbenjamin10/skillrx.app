'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { INDIA_LEAD, INDIA_LINES } from '../../data/india-lines';
import { markedParts, toggleRange, type Range } from '../../data/marks';
import styles from './MarkPassage.module.css';

/** The passage as pieces that can be marked: the opening line, then each cause. */
const LINES = [INDIA_LEAD, ...INDIA_LINES.map((l) => l.name + l.rest)];
const nameOf = (i: number) => (i ? INDIA_LINES[i - 1]!.name.length : 0);

const lettersIn = (marks: Range[][]) => marks.flat().reduce((n, [a, b]) => n + b - a, 0);

/** How far into its line a point of the browser's selection is. */
function offsetIn(line: Element, node: Node, offset: number): number {
  const r = document.createRange();
  r.selectNodeContents(line);
  r.setEnd(node, offset);
  return r.toString().length;
}

/**
 * A real passage to mark as in the app: tap a line (or press Enter on it), or drag across any words. The marks are ranges of each line, so React
 * draws them; the browser's selection is only read.
 */
export function MarkPassage() {
  const box = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<Range[][]>(() => LINES.map((l, i) => (i === 3 ? [[0, l.length]] : [])));
  const [said, setSaid] = useState('Lines you mark in the app are kept for you.');

  const tap = (i: number) => {
    const on = marks[i]!.length === 0;
    setMarks((m) => m.map((r, k) => (k === i ? (on ? [[0, LINES[i]!.length]] : []) : r)));
    setSaid(on ? 'Marked. In the app this line is kept for you.' : 'Mark removed.');
  };

  /** The words dragged over, line by line; false when nothing was selected here. */
  const drag = (): boolean => {
    const s = window.getSelection();
    if (!s || s.isCollapsed || !s.rangeCount || !box.current?.contains(s.anchorNode) || !box.current.contains(s.focusNode)) return false;
    const r = s.getRangeAt(0);
    const lines = [...box.current.querySelectorAll('[data-line]')];
    const picked = lines.map((el, i): Range | null => {
      if (!r.intersectsNode(el)) return null;
      const from = el.contains(r.startContainer) ? offsetIn(el, r.startContainer, r.startOffset) : 0;
      const to = el.contains(r.endContainer) ? offsetIn(el, r.endContainer, r.endOffset) : LINES[i]!.length;
      return to > from ? [from, to] : null;
    });
    s.removeAllRanges();
    const now = marks.map((was, i) => (picked[i] ? toggleRange(was, picked[i]) : was));
    setMarks(now);
    setSaid(lettersIn(now) < lettersIn(marks) ? 'Mark removed.' : 'Marked. In the app these words are kept for you.');
    return true;
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    tap(i);
  };

  return (
    <>
      <div
        ref={box}
        className={styles.prose}
        onClick={(e) => {
          if (drag()) return;
          const line = (e.target as Element).closest('[data-line]');
          if (line) tap(Number(line.getAttribute('data-line')));
        }}
      >
        {LINES.map((text, i) => (
          <span
            key={text}
            data-line={i}
            role="button"
            tabIndex={0}
            aria-pressed={marks[i]!.length > 0}
            className={styles.line}
            onKeyDown={(e) => onKey(e, i)}
          >
            {markedParts(text, marks[i]!, nameOf(i)).map((p) => {
              const words = p.bold ? <b>{p.text}</b> : p.text;
              return p.marked ? <mark key={p.at} className={styles.mark}>{words}</mark> : <span key={p.at}>{words}</span>;
            })}{' '}
          </span>
        ))}
      </div>
      <p className={styles.said} aria-live="polite">{said}</p>
    </>
  );
}
