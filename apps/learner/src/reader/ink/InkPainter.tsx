import { HIGHLIGHTER_OPACITY, type InkPainterProps } from './paint';

/**
 * The web's painter (react-native-web renders DOM): one plain SVG, no canvas and no wasm. It never takes a touch or a
 * click, so selecting words and highlighting under the ink work as before; it is hidden from screen readers (the
 * card and My marks say what ink there is).
 */
export function InkPainter({ lines, width, height, opacity = 1 }: InkPainterProps) {
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden focusable="false" style={{ display: 'block', pointerEvents: 'none', opacity }}>
      {lines.map((l) => (
        <path key={l.key} d={l.d} fill="none" stroke={l.colour} strokeWidth={l.width} strokeLinecap="round" strokeLinejoin="round" strokeOpacity={l.highlighter ? HIGHLIGHTER_OPACITY : 1} />
      ))}
    </svg>
  );
}
