import { font, type } from '@skillrx/tokens';
import { announceProps, Button } from '@skillrx/ui';
import { useEffect, useRef, type ComponentRef } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { focusOn } from '../focusOn';
import { readerButtons, useReaderTheme } from '../theme';
import type { QuestionReport } from './useReport';

const WEB = Platform.OS === 'web';
/** The sheet the report was written in has gone by then. */
const FOCUS_AFTER_MS = 400;

/**
 * A question's "Report an error", the last link of its explanation, and what it becomes once sent: "Reported." with Undo
 * (boards ReportDone, WebReported). The keyboard goes to what took the place of the link she used.
 */
export function ReportLink({ report: r }: { report: QuestionReport }) {
  const t = useReaderTheme();
  const colors = readerButtons(t);
  const button = useRef<ComponentRef<typeof Button>>(null);
  const { state, writing } = r;
  const was = useRef({ state, writing });
  useEffect(() => {
    const before = was.current;
    was.current = { state, writing };
    // Only for what she just did here: the report closed (sent or not), or her Undo came back. A send that ends after she
    // closed it finds her reading, and the line is said without moving her.
    const closed = before.writing && !writing;
    if (!closed && (before.state !== 'undoing' || state === 'undoing')) return;
    const id = setTimeout(() => focusOn(button.current), FOCUS_AFTER_MS);
    return () => clearTimeout(id);
  }, [state, writing]);
  if (r.state === 'none') return <Button ref={button} variant="link" label="Report an error" onPress={r.onReport} colors={colors} />;
  const failed = r.state === 'notUndone';
  const unsent = r.state === 'notSent';
  return (
    <View style={styles.row}>
      <Text {...announceProps('status', WEB)} style={[styles.said, { color: t.secondary }]}>{unsent ? 'Not sent.' : failed ? 'Not undone.' : 'Reported.'}</Text>
      {unsent ? <Button ref={button} variant="link" label="Try again" accessibilityLabel="Try to send the report again" onPress={r.onReport} colors={colors} /> : null}
      {r.onUndo ? <Button ref={button} variant="link" label={failed ? 'Try again' : 'Undo'} accessibilityLabel={failed ? 'Try to undo the report again' : 'Undo the report'} disabled={r.state === 'undoing'} onPress={r.onUndo} colors={colors} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: 8 },
  said: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
});
