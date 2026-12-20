import type { ReactNode } from 'react';
import styles from './PenMark.module.css';

const LOOP = 'M30,7 C80,1 150,2 184,9 C198,13 200,40 197,62 C195,80 180,88 150,89 C100,92 50,91 20,86 C4,82 2,60 3,40 C4,20 12,10 34,6 C52,3 70,4 92,6';
const UNDER = 'M2,8 C40,3 80,10 120,6 C150,3 180,8 198,5';

/**
 * The pen: one hand-drawn loop or underline in pen ink around a few words (brand board v1, "Take as prescribed"; one
 * per frame). Pen ink on paper, pen-night on ink. The words stay plain text; the stroke is decoration.
 */
export function PenMark({ children, kind = 'loop', night = false }: { children: ReactNode; kind?: 'loop' | 'under'; night?: boolean }) {
  const cls = [styles.mark, kind === 'under' ? styles.under : styles.loop, night ? styles.night : styles.day].join(' ');
  return (
    <span className={cls}>
      {children}
      <svg viewBox={kind === 'under' ? '0 0 200 12' : '0 0 200 92'} preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d={kind === 'under' ? UNDER : LOOP} />
      </svg>
    </span>
  );
}
