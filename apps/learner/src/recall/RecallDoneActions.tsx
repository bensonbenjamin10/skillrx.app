import type { TodayTopic } from '@skillrx/contracts';
import { color, font, radius, space, touchTarget } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/**
 * The way on from recall (board "Recall done"): today's topic when it is still to read ("Next: Fever of unknown
 * origin · 15 min"), and back to Today; with no topic left today, back to Today is the one button.
 */
export function RecallDoneActions({ next, onNext, onToday }: { next: TodayTopic | null; onNext: (slug: string) => void; onToday: () => void }) {
  return (
    <View style={styles.box}>
      {next ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`Next: ${next.title}, ${next.minutes} min`} onPress={() => onNext(next.slug)} style={({ pressed }) => [styles.main, pressed && styles.dim]}>
          <Text style={[styles.mainText, styles.centred]}>
            {`Next: ${next.title}`}
            <Text style={styles.extra}>{` · ${next.minutes} min`}</Text>
          </Text>
        </Pressable>
      ) : null}
      <Pressable
        accessibilityRole="button"
        onPress={onToday}
        style={({ pressed }) => [next ? styles.quiet : styles.main, pressed && styles.dim]}
      >
        <Text style={next ? styles.quietText : styles.mainText}>Back to Today</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 6 },
  main: { minHeight: 52, borderRadius: radius.lg, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xl, paddingVertical: space.sm },
  mainText: { fontFamily: font.uiSemibold, fontSize: 16, color: color.onAccent },
  extra: { fontFamily: font.ui, color: color.onAccentSoft },
  centred: { textAlign: 'center' },
  quiet: { minHeight: touchTarget, alignItems: 'center', justifyContent: 'center' },
  quietText: { fontFamily: font.uiSemibold, fontSize: 15, color: color.teal },
  dim: { opacity: 0.85 },
});
