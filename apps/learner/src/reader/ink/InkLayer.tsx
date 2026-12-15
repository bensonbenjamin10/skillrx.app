import type { InkSpace } from '@skillrx/contracts';
import { useEffect, useRef, type ComponentRef } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { canvasFor, placeLine } from './engine';
import { useInk } from './InkContext';
import { InkPainter } from './InkPainter';
import { paintLines } from './paint';
import type { InkSize } from './plan';
import { useReaderTheme } from '../theme';

interface Props {
  block: string;
  space: InkSpace;
  /** This view's width is the block's own drawn width (a table's grid), recorded in a frame's `blockWidths`. */
  own?: boolean;
}

/**
 * A block's ink origin (registry `InkOrigin`) and her ink over it (boards PenTablet, PenPhone), drawn only where it
 * sits over the same words it was written on (the plan's `over`). Laid over the block's drawn view in `BlockView`; a
 * table lays it over its scroll content (so ink moves with the columns) and a picture round its frame (`box` ink,
 * scaled to its drawn size). It measures itself only when its block has ink. It never takes a touch.
 */
export function InkLayer({ block, space, own = false }: Props) {
  const t = useReaderTheme();
  const ink = useInk();
  const ref = useRef<ComponentRef<typeof View>>(null);
  const last = useRef<InkSize | null>(null);
  const want = !!ink?.plan.inked.has(block);
  const measure = ink?.measure;
  const origins = ink?.origins;
  useEffect(() => {
    const view = ref.current;
    if (!origins || !view) return;
    const origin = { view, own };
    origins.set(block, origin);
    return () => origins.drop(block, origin);
  }, [origins, block, own]);
  // Ink that arrives after the block was laid out takes the size it was laid out at.
  useEffect(() => {
    if (want && last.current) measure?.(block, last.current);
  }, [want, measure, block]);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    last.current = { width, height };
    if (want) measure?.(block, last.current);
  };
  const size = ink?.sizes.get(block);
  const over = (ink?.plan.over.get(block) ?? []).filter((l) => l.space === space);
  const canvas = over.length && size ? canvasFor(over.map((l) => placeLine(l, size)), size) : null;
  return (
    <View ref={ref} collapsable={false} pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={onLayout}>
      {canvas ? (
        <View style={{ position: 'absolute', left: canvas.left, top: canvas.top }}>
          <InkPainter lines={paintLines(canvas.lines, t)} width={canvas.width} height={canvas.height} />
        </View>
      ) : null}
    </View>
  );
}
