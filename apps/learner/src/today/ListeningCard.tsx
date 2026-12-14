import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { HeadphonesIcon } from '../reader/listen/HeadphonesIcon';
import type { ListeningLine } from './listening';

interface Props {
  line: ListeningLine;
  /** Opens the note and starts Listen at the stored place (one tap, no detour). */
  onResume: () => void;
  onDismiss: () => void;
}

/**
 * "Resume listening" on Today, under the day's session (board ListenStates2; R1-163): the note the doctor stopped
 * listening to part way. A tap opens it and listens on from her sentence; ✕ puts it away for this visit.
 */
export function ListeningCard({ line, onResume, onDismiss }: Props) {
  return (
    <View style={styles.card}>
      <Pressable accessibilityRole="button" accessibilityLabel={line.label} accessibilityHint="Opens the note and plays from there" onPress={onResume} style={styles.main}>
        <HeadphonesIcon color={color.tealText} />
        <View style={styles.words}>
          <Text style={styles.title}>Resume listening</Text>
          <Text numberOfLines={2} style={styles.sub}>{line.sub}</Text>
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Not now" onPress={onDismiss} style={styles.close}>
        <Text style={styles.x}>✕</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', paddingLeft: space.lg, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.md },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: touchTarget, paddingVertical: space.md },
  words: { flex: 1, minWidth: 0 },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  sub: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  close: { minWidth: touchTarget, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center' },
  x: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
});
