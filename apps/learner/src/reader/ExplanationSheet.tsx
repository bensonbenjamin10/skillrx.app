import { Button, Sheet } from '@skillrx/ui';
import { useRef, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ReportForm } from './report/ReportForm';
import type { useReport } from './report/useReport';
import { readerButtons, useReaderTheme } from './theme';

/**
 * The explanation as a sheet over the note (board "Explain"): the note stays where it was beneath a scrim, so closing
 * it ("Keep reading", the ✕, a tap on the scrim, Back) returns the doctor to the same line. A bottom sheet on phones;
 * on a tablet with no margin beside the note the one `Sheet`'s centred card, at most 640 wide (A17, A3-02), in the
 * reader's theme. "Keep reading" is pinned under the scrolling explanation, so it is always in view (device test 12 Dec:
 * on a phone it sat below the fold). "Report an error" is written in the same sheet, no shorter than the explanation
 * was (board ReportStart); closing it leads back to the explanation, which waits under it on the same tab.
 */
export function ExplanationSheet({ open, onClose, report, children }: { open: boolean; onClose: () => void; report: ReturnType<typeof useReport>; children: ReactNode }) {
  const t = useReaderTheme();
  const height = useRef(0);
  const [held, setHeld] = useState(0);
  const writing = open ? report.open : null;
  // Read as the report opens: the explanation's own height, not the report's.
  if (writing && held !== height.current) setHeld(height.current);
  return (
    <Sheet open={open} onClose={writing ? report.close : onClose} closeLabel={writing ? 'Close without sending' : 'Close and keep reading'} colors={{ surface: t.sheet, scrim: t.scrim, handle: t.control, close: t.secondary }}>
      {writing ? (
        <View style={styles.report}>
          <View style={{ height: held }} />
          <View style={styles.form}>
            <ReportForm key={writing.id} report={writing} edit={report.edit} onSend={report.send} />
          </View>
        </View>
      ) : null}
      <View style={writing ? styles.away : styles.explanation} onLayout={(e) => { if (!writing) height.current = e.nativeEvent.layout.height; }}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
          {children}
        </ScrollView>
        <Button label="Keep reading" onPress={onClose} colors={readerButtons(t)} style={styles.keep} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  explanation: { flexShrink: 1 },
  // As tall as the taller of the two, and shorter than both when the keyboard leaves less room: the form then scrolls.
  report: { flexShrink: 1, flexDirection: 'row' },
  form: { flex: 1, minWidth: 0 },
  // Kept as it was, on its tab, and out of reach while the report is written.
  away: { display: 'none' },
  scroll: { marginHorizontal: -8, flexShrink: 1 },
  content: { paddingHorizontal: 8, paddingTop: 6, paddingBottom: 8 },
  keep: { marginTop: 8 },
});
