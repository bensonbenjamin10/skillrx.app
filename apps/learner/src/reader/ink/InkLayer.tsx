import type { InkSpace } from '@skillrx/contracts';
import { StyleSheet, View } from 'react-native';
import { canvasFor, placeLine } from './engine';
import { InkPainter } from './InkPainter';
import { paintLines } from './paint';
import type { BlockInk } from './useBlockInk';
import { useReaderTheme } from '../theme';

/**
 * Her ink over a block's words (boards PenTablet, PenPhone), drawn only where it sits over the same words it was
 * written on (`showAs`). It lies over the block's drawn view, whose top left is where `px` ink is measured from, and
 * measures that view (a wide block's own width decides whether its ink is in place). It never takes a touch.
 * Picture ink (`box`) is drawn by `PictureInk` with this layer laid over the picture alone, scaled to its drawn size.
 */
export function InkLayer({ ink, space }: { ink: BlockInk; space: InkSpace }) {
  const t = useReaderTheme();
  const over = ink.sorted.over.filter((l) => l.space === space);
  const rect = ink.size ?? { width: 0, height: 0 };
  const canvas = over.length && ink.size ? canvasFor(over.map((l) => placeLine(l, rect)), rect) : null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={ink.onLayout}>
      {canvas ? (
        <View style={{ position: 'absolute', left: canvas.left, top: canvas.top }}>
          <InkPainter lines={paintLines(canvas.lines, t)} width={canvas.width} height={canvas.height} />
        </View>
      ) : null}
    </View>
  );
}
