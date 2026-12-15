import { Canvas, Group, Path } from '@shopify/react-native-skia';
import { HIGHLIGHTER_OPACITY, type InkPainterProps } from './paint';

/**
 * The phone and tablet painter: Skia (the pen draws with it too, R1-167). The only file that imports Skia. Its parent
 * never takes touches (pointerEvents none), so reading, scrolling and highlighting under the ink work as before. It is
 * see-through (`opaque` off, a TextureView on Android): never a dark box over the words.
 */
export function InkPainter({ lines, width, height, opacity = 1 }: InkPainterProps) {
  return (
    <Canvas style={{ width, height, backgroundColor: 'transparent' }} opaque={false} android={{ surfaceType: 'TextureView' }} pointerEvents="none">
      <Group opacity={opacity}>
        {lines.map((l) => (
          <Path key={l.key} path={l.d} style="stroke" color={l.colour} strokeWidth={l.width} strokeCap="round" strokeJoin="round" opacity={l.highlighter ? HIGHLIGHTER_OPACITY : 1} />
        ))}
      </Group>
    </Canvas>
  );
}
