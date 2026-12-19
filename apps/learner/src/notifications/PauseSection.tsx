import { color, font, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  /** Another call is running: both buttons wait. */
  busy: boolean;
  /** This pause is running: its own button says so. */
  pausing: 'day' | 'week' | null;
  /** A pause that failed, said here rather than by Save. */
  error: string | null;
  onPause: (span: 'day' | 'week') => void;
}

/**
 * Pause (board NotifPhone): for a day or a week, starting at once, without Save. While paused it pauses again from
 * now (the panel above, and a toast, say until when).
 */
export function PauseSection({ busy, pausing, error, onPause }: Props) {
  const label = (span: 'day' | 'week', words: string) => (pausing === span ? 'Pausing…' : words);
  return (
    <>
      <Text accessibilityRole="header" style={styles.h2}>Pause</Text>
      <View style={styles.row}>
        <Button variant="secondary" size="md" label={label('day', 'For a day')} busy={pausing === 'day'} disabled={busy} onPress={() => onPause('day')} style={styles.equal} />
        <Button variant="secondary" size="md" label={label('week', 'For a week')} busy={pausing === 'week'} disabled={busy} onPress={() => onPause('week')} style={styles.equal} />
      </View>
      {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
      <Text style={styles.note}>Starts at once. Payment and account messages still come.</Text>
    </>
  );
}

const styles = StyleSheet.create({
  h2: { marginTop: 26, fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  row: { marginTop: space.md, flexDirection: 'row', gap: space.sm },
  equal: { flex: 1 },
  error: { marginTop: space.sm, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.danger },
  note: { marginTop: 14, fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
});
