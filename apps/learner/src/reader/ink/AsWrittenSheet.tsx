import { font, radius, type } from '@skillrx/tokens';
import { Button, Sheet } from '@skillrx/ui';
import { useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { canvasFor, type InkLine } from './engine';
import { InkPainter } from './InkPainter';
import { paintLines } from './paint';
import { asWritten, writtenOn } from './preview';
import { readerButtons, useReaderTheme } from '../theme';

interface Props {
  lines: readonly InkLine[] | null;
  ratios: ReadonlyMap<string, number>;
  onClose: () => void;
}

/**
 * "See it as written": her ink at the size she wrote it, at the width of the page she wrote on, scrolled sideways where
 * that is wider than the screen. Only the ink: the words under it moved, which is why it is in a card. While it closes
 * it keeps the ink it showed, so it never fades out over empty paper (L2).
 */
export function AsWrittenSheet({ lines, ratios, onClose }: Props) {
  const t = useReaderTheme();
  const kept = useRef<readonly InkLine[]>([]);
  if (lines?.length) kept.current = lines;
  const shown = kept.current;
  const width = Math.max(0, ...shown.map((l) => l.frame.blockWidths?.[l.block] ?? l.frame.width));
  const canvas = canvasFor(asWritten(shown, ratios), { width, height: 0 });
  return (
    <Sheet open={!!lines?.length} onClose={onClose} closeLabel="Close your ink" accessibilityLabel="Your ink as written" colors={{ surface: t.sheet, scrim: t.scrim, handle: t.control, close: t.secondary }}>
      <Text style={[styles.label, { color: t.muted }]}>{`Your ink · ${writtenOn(shown)}`}</Text>
      <ScrollView horizontal style={[styles.paper, { backgroundColor: t.page, borderColor: t.border }]} contentContainerStyle={styles.content}>
        <ScrollView style={styles.tall} nestedScrollEnabled>
          <View style={{ width: canvas.width, height: canvas.height }}>
            <InkPainter lines={paintLines(canvas.lines, t)} width={canvas.width} height={canvas.height} />
          </View>
        </ScrollView>
      </ScrollView>
      <Button label="Back to the note" onPress={onClose} colors={readerButtons(t)} style={styles.back} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  label: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, marginBottom: 8 },
  paper: { flexGrow: 0, borderWidth: 1, borderRadius: radius.md },
  content: { padding: 12 },
  tall: { maxHeight: 420 },
  back: { marginTop: 12 },
});
