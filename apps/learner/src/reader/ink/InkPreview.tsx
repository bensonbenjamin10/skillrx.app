import { useState } from 'react';
import { View } from 'react-native';
import { fitInk, type PlacedLine } from './engine';
import { InkPainter } from './InkPainter';
import { paintLines } from './paint';
import { useReaderTheme } from '../theme';

interface Props {
  lines: readonly PlacedLine[];
  /** The tallest it may be: taller ink is shrunk to fit (never grown past the size she wrote it). */
  maxHeight: number;
  opacity?: number;
}

/** Her ink on its own, in a card (board PenWeb2, "Your ink · Written on your tablet"): fitted to the card's width. */
export function InkPreview({ lines, maxHeight, opacity }: Props) {
  const t = useReaderTheme();
  const [room, setRoom] = useState(0);
  const fitted = room > 0 ? fitInk(lines, room, maxHeight) : null;
  return (
    <View pointerEvents="none" onLayout={(e) => setRoom(e.nativeEvent.layout.width)} style={{ alignSelf: 'stretch', minHeight: fitted ? fitted.height : 0 }}>
      {fitted && fitted.width > 0 ? <InkPainter lines={paintLines(fitted.lines, t)} width={Math.ceil(fitted.width)} height={Math.ceil(fitted.height)} opacity={opacity} /> : null}
    </View>
  );
}
