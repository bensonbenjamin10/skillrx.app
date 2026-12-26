'use client';

import { FILM_H, FILM_W, type FilmLayer, type FilmScene } from '@skillrx/contracts';
import { filmLook } from '@skillrx/tokens';
import { memo, useId, useLayoutEffect, useRef, type RefObject } from 'react';
import { countAt, poseAt } from '../../film/pose';
import styles from './FilmPlayer.module.css';
import { LayerSvg } from './LayerSvg';

/** What a layer turns and grows about: as given, or its middle; one that stretches or is raised holds its left or its foot. */
function pivotOf(l: FilmLayer, el: SVGGElement): readonly [number, number] {
  if (l.pivot) return [l.pivot.x, l.pivot.y];
  const b = el.getBBox();
  return [l.enter === 'stretch' ? b.x : b.x + b.width / 2, l.enter === 'raise' ? b.y + b.height : b.y + b.height / 2];
}

/** One scene's picture. It hands `draw` to the player, which moves the layers without React drawing them again. */
export const FilmStage = memo(function FilmStage({ scene, still, draw }: { scene: FilmScene; still: boolean; draw: RefObject<(t: number) => void> }) {
  const svg = useRef<SVGSVGElement>(null);
  const id = `look${useId().replace(/\W/g, '')}`;
  const look = filmLook[scene.look];
  useLayoutEffect(() => {
    const parts = scene.layers.map((l) => {
      const el = svg.current!.querySelector<SVGGElement>(`[data-layer="${l.id}"]`)!;
      return { l, el, about: pivotOf(l, el), counts: [...el.querySelectorAll<SVGTextElement>('[data-count]')] };
    });
    draw.current = (t) => {
      for (const { l, el, about: [x, y], counts } of parts) {
        const p = poseAt(l, t, still);
        el.setAttribute('transform', `translate(${p.x + x} ${p.y + y}) rotate(${p.turn}) scale(${p.sx} ${p.sy}) translate(${-x} ${-y})`);
        el.setAttribute('opacity', String(p.show));
        for (const c of counts) c.textContent = still ? c.dataset.count! : countAt(c.dataset.count!, l.after ?? 0, t);
      }
    };
    draw.current(0);
  }, [scene, still, draw]);
  return (
    <svg ref={svg} viewBox={`0 0 ${FILM_W} ${FILM_H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={styles.stage}>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor={look.top} /><stop offset="1" stopColor={look.foot} /></linearGradient>
      <rect width={FILM_W} height={FILM_H} fill={`url(#${id})`} />
      <g fill={look.round} opacity=".2"><circle cx="60" cy="80" r="130" /><circle cx="350" cy="300" r="150" /></g>
      {scene.layers.map((l) => <LayerSvg key={l.id} layer={l} opacity={poseAt(l, 0).show} />)}
    </svg>
  );
});
