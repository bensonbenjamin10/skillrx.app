import type { Scene } from '@skillrx/contracts';
import { drawing } from '@skillrx/tokens';
import { LayerSvg } from './LayerSvg';

/** An update's drawing, still. `quiet`: the words beside it already say what it shows. */
export function Still({ scene, quiet = false, className }: { scene: Scene; quiet?: boolean; className?: string }) {
  return (
    <svg viewBox={`0 0 ${scene.w} ${scene.h}`} className={className} {...(quiet ? { 'aria-hidden': true } : { role: 'img', 'aria-label': scene.alt })}>
      <rect width="100%" height="100%" fill={drawing[scene.ground]} />
      {scene.layers.map((l) => <LayerSvg key={l.id} layer={l} opacity={l.show} />)}
    </svg>
  );
}
