import type { Layer, Scene, Step } from '@skillrx/contracts';

/** Where a layer stands: moved, how strongly it shows, and the words it says in place of its own. */
export interface Stand {
  dx: number;
  dy: number;
  show: number;
  say: string | undefined;
}

/** A layer at a step, or as drawn where the step does not name it (contracts' `LayerAt`). */
export function standOf(layer: Layer, step: Step | null): Stand {
  const at = step?.at.find((a) => a.layer === layer.id);
  return { dx: at?.dx ?? 0, dy: at?.dy ?? 0, show: at?.show ?? layer.show ?? 1, say: at?.say };
}

/** A drawing filling a box as a photo fills its frame: how much it grows, and what is cut evenly from both sides. */
export function coverOf(scene: Pick<Scene, 'w' | 'h'>, width: number, height: number): { scale: number; left: number; top: number } {
  const scale = Math.max(width / scene.w, height / scene.h);
  return { scale, left: (width - scene.w * scale) / 2, top: (height - scene.h * scale) / 2 };
}

/** The step whose words take the most room: it holds the place of all of them, so nothing below moves as they change. */
export const longestStep = (steps: readonly Step[]): Step => steps.reduce((a, b) => (b.title.length + b.line.length > a.title.length + a.line.length ? b : a));
