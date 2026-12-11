import type { TodayTopic } from '@skillrx/contracts';
import { Button } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';

/**
 * The way on from recall (board "Recall done"): today's topic when it is still to read ("Next: Fever of unknown
 * origin · 15 min"), and back to Today; with no topic left today, or today's free reading used up (the caller leaves
 * `next` out then), back to Today is the one button.
 */
export function RecallDoneActions({ next, onNext, onToday }: { next: TodayTopic | null; onNext: (slug: string) => void; onToday: () => void }) {
  return (
    <View style={styles.box}>
      {next ? <Button label={`Next: ${next.title} · ${next.minutes} min`} accessibilityLabel={`Next: ${next.title}, ${next.minutes} min`} onPress={() => onNext(next.slug)} /> : null}
      <Button label="Back to Today" variant={next ? 'link' : 'primary'} onPress={onToday} style={next ? styles.center : undefined} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 6 },
  center: { alignSelf: 'center' },
});
