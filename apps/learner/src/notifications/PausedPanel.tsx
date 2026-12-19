import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { pausedTitle } from './words';

/** While paused (board NotifPaused): until when, and "Resume now", which works at once (a toast says so). */
export function PausedPanel({ until, busy, resuming, onResume }: { until: Date; /** Another call is running. */ busy: boolean; resuming: boolean; onResume: () => void }) {
  return (
    <View style={styles.panel}>
      <Text style={styles.title}>{pausedTitle(until)}</Text>
      <Text style={styles.body}>Rx sends nothing until then. Payment and account messages still come.</Text>
      <View style={styles.resume}>
        <Button variant="secondary" size="md" label={resuming ? 'Resuming…' : 'Resume now'} busy={resuming} disabled={busy} onPress={onResume} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { marginTop: space.xl, backgroundColor: color.tealWash, borderWidth: 1, borderColor: color.tealLine, borderRadius: radius.md, paddingVertical: 14, paddingHorizontal: space.lg, gap: 4 },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  body: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  resume: { marginTop: space.sm },
});
