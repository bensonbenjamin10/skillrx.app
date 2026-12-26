'use client';

import { sitePages } from '@skillrx/tokens';
import { useEffect, useRef } from 'react';
import { gridFor, PAGE_TALL } from '../../data/pages-grid';
import { useReducedMotion } from '../../reduced-motion';
import styles from './PagesField.module.css';

const FILL_MS = 900;

function paint(cv: HTMLCanvasElement, total: number, shown: number) {
  const width = cv.clientWidth;
  const g = cv.getContext('2d');
  if (!width || !g) return;
  const { size, cols, step, rowStep, height } = gridFor(total, width);
  const scale = Math.min(2, window.devicePixelRatio || 1);
  const tall = size * PAGE_TALL;
  cv.style.height = `${height}px`;
  cv.width = Math.round(width * scale);
  cv.height = Math.round(height * scale);
  g.scale(scale, scale);
  for (let i = 0; i < total; i++) {
    const x = (i % cols) * step;
    const y = Math.floor(i / cols) * rowStep + 1;
    const filled = Math.min(1, Math.max(0, shown - i));
    g.beginPath();
    g.roundRect(x + 0.75, y + 0.75, size - 1.5, tall - 1.5, Math.min(5, size * 0.13));
    if (filled === 0) {
      g.strokeStyle = sitePages.left;
      g.lineWidth = 1.3;
      g.stroke();
      continue;
    }
    g.globalAlpha = filled;
    g.fillStyle = sitePages.paper;
    g.fill();
    g.fillStyle = sitePages.mark;
    g.fillRect(x + size * 0.18, y + tall * 0.24, size * 0.64, Math.max(1.6, tall * 0.15));
    if (size > 13) {
      g.fillStyle = sitePages.line;
      for (const [row, wide] of [[0.54, 0.64], [0.72, 0.4]] as const) g.fillRect(x + size * 0.18, y + tall * row, size * wide, Math.max(1, size * 0.06));
    }
    g.globalAlpha = 1;
  }
}

/** One page for every live note; the ones read in time fill as the answers change. */
export function PagesField({ total, read }: { total: number; read: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const shown = useRef(0);
  const calm = useReducedMotion();
  useEffect(() => {
    const cv = canvas.current!;
    let frame = 0;
    const from = Math.min(shown.current, total);
    const began = performance.now();
    const run = (now: number) => {
      const k = calm ? 1 : Math.min(1, Math.max(0, (now - began) / FILL_MS));
      shown.current = k < 1 ? from + (read - from) * (1 - (1 - k) ** 3) : read;
      paint(cv, total, shown.current);
      if (k < 1) frame = requestAnimationFrame(run);
    };
    run(began);
    let width = cv.clientWidth;
    const eye = new ResizeObserver(() => {
      if (cv.clientWidth === width) return;
      width = cv.clientWidth;
      paint(cv, total, shown.current);
    });
    eye.observe(cv);
    return () => {
      cancelAnimationFrame(frame);
      eye.disconnect();
    };
  }, [total, read, calm]);
  return <canvas ref={canvas} role="img" aria-label={`${total} pages, ${read} of them filled`} className={styles.pages} />;
}
