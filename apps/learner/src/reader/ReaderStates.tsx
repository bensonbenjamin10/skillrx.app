import { font, radius, touchTarget } from '@skillrx/tokens';
import { ReaderScreen } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from './theme';
import type { LoadFailure } from './useTopicData';

const COPY = {
  offline: { title: "You're offline.", body: 'This topic needs a connection to open. Your place and answers are kept.', retry: true },
  notFound: { title: "This topic isn't available.", body: 'It may be under review. Your place and answers are kept for when it is back.', retry: false },
  other: { title: "Couldn't open this topic.", body: 'Something went wrong on our side. Try again.', retry: true },
} as const;

/**
 * The reader before the note is in (board "States"): the shapes of real blocks while loading, never a spinner; then
 * offline, not available or a failure, each with a way on.
 */
export function ReaderStates({ failure, onRetry, onClose }: { failure: LoadFailure | null; onRetry: () => void; onClose: () => void }) {
  const t = useReaderTheme();
  const header = (
    <View style={[styles.bar, { borderBottomColor: t.bar }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close topic" onPress={onClose} style={styles.icon}>
        <Text style={[styles.x, { color: t.ink }]}>✕</Text>
      </Pressable>
    </View>
  );
  if (!failure)
    return (
      <ReaderScreen background={t.page} header={header}>
        <View style={styles.bones} accessibilityRole="progressbar" accessibilityLabel="Loading the note">
          {[{ h: 26, w: '70%' }, { h: 14 }, { h: 14 }, { h: 14, w: '60%' }, { h: 80, r: radius.md }, { h: 14 }, { h: 14, w: '80%' }].map((b, i) => (
            <View key={i} style={{ height: b.h, width: (b.w ?? '100%') as `${number}%`, borderRadius: b.r ?? 7, backgroundColor: t.track }} />
          ))}
        </View>
      </ReaderScreen>
    );
  const c = failure.kind === 'other' ? COPY.other : COPY[failure.kind];
  const ref = failure.kind === 'other' && failure.ref ? ` (Ref ${failure.ref})` : '';
  return (
    <ReaderScreen background={t.page} header={header}>
      <View accessibilityRole="alert" style={[styles.box, { backgroundColor: t.surface, borderColor: t.border }]}>
        <Text style={[styles.title, { color: t.ink }]}>{c.title}</Text>
        <Text style={[styles.body, { color: t.muted }]}>{c.body + ref}</Text>
        <Pressable accessibilityRole="button" onPress={c.retry ? onRetry : onClose} style={({ pressed }) => [styles.button, { backgroundColor: t.teal }, pressed && styles.dim]}>
          <Text style={[styles.label, { color: t.onAccent }]}>{c.retry ? 'Try again' : 'Back to Today'}</Text>
        </Pressable>
      </View>
    </ReaderScreen>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 6, borderBottomWidth: 1 },
  icon: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  x: { fontFamily: font.ui, fontSize: 18 },
  bones: { gap: 12, paddingTop: 24 },
  box: { marginTop: 32, gap: 10, padding: 18, borderRadius: radius.xl, borderWidth: 1 },
  title: { fontFamily: font.uiSemibold, fontSize: 15, lineHeight: 21 },
  body: { fontFamily: font.ui, fontSize: 13, lineHeight: 18 },
  button: { minHeight: touchTarget + 4, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  label: { fontFamily: font.uiSemibold, fontSize: 15 },
  dim: { opacity: 0.85 },
});
