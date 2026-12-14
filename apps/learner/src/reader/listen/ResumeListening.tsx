import { font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { HeadphonesIcon } from './HeadphonesIcon';

/**
 * "Resume listening" at the note's top (board ListenStates2, E1): where listening stopped part way, from the server's
 * listen place (R1-25 P5), on any device. A tap listens on from that sentence; ✕ puts it away for this visit.
 */
export function ResumeListening({ section, onResume, onDismiss }: { section: string; onResume: () => void; onDismiss: () => void }) {
  const t = useReaderTheme();
  return (
    <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.border }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Resume listening from ${section}`} onPress={onResume} style={styles.main}>
        <HeadphonesIcon color={t.tealText} />
        <View style={styles.words}>
          <Text style={[styles.title, { color: t.ink }]}>Resume listening</Text>
          <Text numberOfLines={1} style={[styles.sub, { color: t.muted }]}>{`From ${section}`}</Text>
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Not now" onPress={onDismiss} style={styles.close}>
        <Text style={[styles.title, { color: t.muted }]}>✕</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', paddingLeft: space.lg, borderWidth: 1, borderRadius: radius.md },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: touchTarget, paddingVertical: space.md },
  words: { flex: 1, minWidth: 0 },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  sub: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  close: { minWidth: touchTarget, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center' },
});
