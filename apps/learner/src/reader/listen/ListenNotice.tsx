import { font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import type { ListenPhase } from './engine';

/** Each notice's words (board ListenStates2; "Not recorded for this note yet", E3's one line for both causes). */
const WORDS: Partial<Record<ListenPhase, { line: string; retry: boolean }>> = {
  loading: { line: 'Getting the voice ready…', retry: false },
  notReady: { line: 'This note isn’t recorded for listening yet. The note itself still reads on screen.', retry: true },
  offline: { line: 'You’re offline. This note’s voice isn’t on this device yet.', retry: true },
  failed: { line: 'The voice didn’t load.', retry: true },
};

/** Nothing recorded from the section in view to the note's end (H3's phrase, on screen: an earlier part is recorded). */
const REST = { line: 'This part isn’t recorded yet. The note itself still reads on screen.', retry: true };

/**
 * What Listen says when it cannot play (board ListenStates2): getting ready (only once it takes a moment: the caller waits), not recorded yet, offline, or a file that
 * did not load; Try again where it may help, and ✕ to put Listen away. It stands where the player would.
 */
export function ListenNotice({ phase, rest, onRetry, onClose }: { phase: ListenPhase; rest: boolean; onRetry: () => void; onClose: () => void }) {
  const t = useReaderTheme();
  const { layoutClass, contentWidth, marginLeft } = useReaderLayout();
  const words = phase === 'notReady' && rest ? REST : WORDS[phase];
  if (!words) return null;
  const wide = layoutClass !== 'phone';
  return (
    <View style={[styles.slot, wide ? { alignItems: 'flex-start', paddingHorizontal: 0, marginLeft } : null]}>
      <View accessibilityRole="alert" style={[styles.strip, { backgroundColor: t.amberTint, borderColor: t.amberLine }, wide ? { width: contentWidth } : null]}>
        <Text style={[styles.line, { color: t.amberText }]}>{words.line}</Text>
        {words.retry ? (
          <Pressable accessibilityRole="button" onPress={onRetry} style={styles.button}>
            <Text style={[styles.retry, { color: t.amberText }]}>Try again</Text>
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" accessibilityLabel="Stop listening" onPress={onClose} style={styles.button}>
          <Text style={[styles.retry, { color: t.amberText }]}>✕</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slot: { padding: space.md },
  strip: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingLeft: space.lg, paddingRight: space.xs, paddingVertical: space.xs, borderWidth: 1, borderRadius: radius.md },
  line: { flex: 1, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  button: { minWidth: touchTarget, minHeight: touchTarget, paddingHorizontal: space.sm, alignItems: 'center', justifyContent: 'center' },
  retry: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
});
