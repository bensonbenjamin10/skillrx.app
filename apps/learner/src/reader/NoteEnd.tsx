import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from './theme';
import type { FinishState } from './useFinish';

/**
 * The end of the note: Finish tells Rx the topic is done (then the first win, or Today). A failed send says so and
 * offers Try again; the doctor's place and answers are already saved.
 */
export function NoteEnd({ finish, finishedBefore, onFinish }: { finish: FinishState; finishedBefore: boolean; onFinish: () => void }) {
  const t = useReaderTheme();
  const sending = finish.state === 'sending';
  const failed = finish.state === 'failed';
  return (
    <View style={[styles.end, { borderTopColor: t.border }]}>
      <Text style={[styles.text, { color: t.muted }]}>
        {failed
          ? finish.offline
            ? "You're offline, so Rx couldn't mark this topic done. Your place and answers are saved."
            : "Couldn't mark this topic done. Your place and answers are saved."
          : "That's the note. Your place and answers are saved on every device you use."}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ busy: sending, disabled: sending }}
        disabled={sending}
        onPress={onFinish}
        style={({ pressed }) => [styles.button, { backgroundColor: t.teal }, (pressed || sending) && styles.dim]}
      >
        {sending ? <ActivityIndicator color={t.onAccent} accessibilityLabel="Finishing" /> : null}
        <Text style={[styles.label, { color: t.onAccent }]}>{failed ? 'Try again' : finishedBefore ? 'Back to Today' : 'Finish topic'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  end: { marginTop: 18, paddingTop: 18, borderTopWidth: 1, gap: 12 },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  button: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: touchTarget + 4, paddingHorizontal: 22, borderRadius: radius.lg },
  label: { fontFamily: font.uiSemibold, fontSize: type.body.size },
  dim: { opacity: 0.85 },
});
