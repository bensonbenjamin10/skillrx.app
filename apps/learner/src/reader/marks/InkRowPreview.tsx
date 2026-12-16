import { useMemo } from 'react';
import { InkPreview } from '../ink/InkPreview';
import { usePenLines } from '../ink/pen/usePenLines';
import { DIMMED_OPACITY } from '../ink/paint';
import { asWritten } from '../ink/preview';
import { useInkMarksHere } from './useInkMarks';

/** The tallest her ink stands in a My marks row (boards PenMarks: a line of handwriting). */
const ROW_INK_MAX = 64;

/**
 * Her ink on one block, drawn small in its My marks row (R1-170; boards PenMarksPhone, PenMarksPortrait,
 * PenMarksTablet, PenWeb2), as she wrote it, fitted to the row. It reads her ink itself (with this visit's strokes), so
 * a stroke redraws the open My marks and not the reader.
 */
export function InkRowPreview({ block, changed, margin = false }: { block: string; changed: boolean; margin?: boolean }) {
  const ink = useInkMarksHere();
  const lines = usePenLines(ink?.source.lines ?? null, ink?.source.pen);
  const ratios = ink?.ratios;
  const placed = useMemo(() => asWritten((lines ?? []).filter((l) => l.block === block && !!l.side === margin), ratios), [lines, block, ratios, margin]);
  return placed.length ? <InkPreview lines={placed} maxHeight={ROW_INK_MAX} opacity={changed ? DIMMED_OPACITY : undefined} /> : null;
}
