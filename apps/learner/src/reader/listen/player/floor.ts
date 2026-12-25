/** One voice of Rx at a time: whoever is about to speak elsewhere (an update's film) asks the others to pause. */
const others = new Set<() => void>();

/** A speaker that pauses when another asks; the answer takes it off again. */
export function yieldsFloor(pause: () => void): () => void {
  others.add(pause);
  return () => void others.delete(pause);
}
export const takeFloor = (): void => others.forEach((pause) => pause());
