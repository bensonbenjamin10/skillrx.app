import type { ComponentRef } from 'react';
import type { View } from 'react-native';

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

type Seen = ComponentRef<typeof View> | null;
const inWindow = (v: Seen): Promise<Box | null> =>
  new Promise((done) => (v ? v.measureInWindow((x, y, width, height) => done(width > 0 && height > 0 ? { x, y, width, height } : null)) : done(null)));

/** Where `v` stands inside `over` (a sheet laid over the page); null while either is not drawn. */
export async function boxIn(v: Seen, over: Seen): Promise<{ box: Box; over: Box } | null> {
  const [a, b] = await Promise.all([inWindow(v), inWindow(over)]);
  return a && b ? { box: { ...a, x: a.x - b.x, y: a.y - b.y }, over: b } : null;
}
