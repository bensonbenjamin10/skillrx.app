'use client';

import { siteColor, sitePens } from '@skillrx/tokens';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { pathOf, touches, type PenTool, type Point, type Stroke } from '../../data/pen-strokes';
import kit from '../kit.module.css';
import styles from './PenSection.module.css';
import { PenTools } from './PenTools';


/** A real passage to write on with a mouse, a finger or a pen. Nothing is kept or sent. */
export function PenPad() {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  /** What the page looked like before each stroke or rub, for Undo. */
  const [past, setPast] = useState<Stroke[][]>([]);
  const [tool, setTool] = useState<PenTool | null>('pen');
  const [color, setColor] = useState<keyof typeof sitePens>('Blue');
  const [finger, setFinger] = useState(false);
  const ink = useRef<SVGSVGElement>(null);
  const doing = useRef<'draw' | 'rub' | null>(null);
  // On a phone a finger scrolls the page until the pen is picked up.
  useEffect(() => {
    if (!window.matchMedia('(pointer: coarse)').matches) return;
    setFinger(true);
    setTool(null);
  }, []);

  const at = (e: { clientX: number; clientY: number }): Point => {
    const r = ink.current!.getBoundingClientRect();
    return [Math.round(e.clientX - r.left), Math.round(e.clientY - r.top)];
  };
  const rub = (p: Point) => setStrokes((all) => (all.some((s) => touches(s.points, p)) ? all.filter((s) => !touches(s.points, p)) : all));
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (!tool || e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setPast((was) => [...was, strokes]);
    doing.current = tool === 'eraser' ? 'rub' : 'draw';
    if (tool === 'eraser') return rub(at(e));
    setStrokes((all) => [...all, { id: (all.at(-1)?.id ?? 0) + 1, tool, color: tool === 'pen' ? sitePens[color] : siteColor.highlight, points: [at(e)] }]);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!doing.current) return;
    if (doing.current === 'rub') return rub(at(e));
    const more = (e.nativeEvent.getCoalescedEvents?.() ?? []).map(at);
    const points = more.length ? more : [at(e)];
    setStrokes((all) => all.map((s, i) => (i === all.length - 1 ? { ...s, points: [...s.points, ...points] } : s)));
  };
  const up = () => {
    if (doing.current === 'rub') setPast((was) => (was.at(-1) === strokes ? was.slice(0, -1) : was)); // it touched nothing
    doing.current = null;
  };
  const undo = () => {
    const was = past.at(-1);
    if (!was) return;
    setStrokes(was);
    setPast(past.slice(0, -1));
  };

  return (
    <>
      <div>
        <h3 className={kit.h3}>Your turn</h3>
        <p className={styles.say}>{finger ? 'Tap the pen, then write on the note. Tap it again to scroll.' : 'Write on this note with your mouse, finger or pen.'}</p>
      </div>
      <div className={styles.pad}>
        <PenTools
          tool={tool}
          color={color}
          canUndo={past.length > 0}
          onTool={(t) => setTool(finger && tool === t ? null : t)}
          onColor={(c) => {
            setColor(c);
            setTool('pen');
          }}
          onUndo={undo}
        />
        <div className={styles.sheet} style={{ touchAction: tool ? 'none' : 'auto' }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <p>
            Classic FUO falls into four groups: <b>infection, cancer, non-infectious inflammatory disease, and everything else</b>. In Western
            series, inflammatory disease has grown as infection has shrunk, and a large share stay undiagnosed; in India, <b>infection still
            leads, and tuberculosis is the single commonest cause</b>. Most FUO is an uncommon presentation of a common disease, not a rare
            disease.
          </p>
          <svg ref={ink} className={styles.ink} aria-hidden="true">
            {strokes.map((s) => (
              <path key={s.id} d={pathOf(s.points)} stroke={s.color} strokeWidth={s.tool === 'pen' ? 3 : 24} strokeOpacity={s.tool === 'pen' ? 1 : 0.65} className={s.tool === 'highlighter' ? styles.highlighter : undefined} />
            ))}
          </svg>
        </div>
      </div>
    </>
  );
}
