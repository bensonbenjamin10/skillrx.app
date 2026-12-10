import { color, font, radius, space } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { OFFLINE } from './errors';

/**
 * Loading and error-with-retry for onboarding (board "States"): shapes of the real content while loading, no
 * spinner; a plain message and "Try again" when it fails. Offline reads as offline, and says nothing is lost.
 */
export function StateView({ error, onRetry }: { error?: string | null; onRetry?: () => void }) {
  if (error)
    return (
      <View style={styles.box} accessibilityRole="alert">
        <Text style={styles.title}>{error === OFFLINE ? "You're offline." : "Couldn't load your setup."}</Text>
        <Text style={styles.body}>{error === OFFLINE ? "Nothing you've saved is lost. Check your connection and try again." : error}</Text>
        {onRetry ? <Button label="Try again" onPress={onRetry} /> : null}
      </View>
    );
  return (
    <View style={styles.skeleton} accessibilityLabel="Loading" accessibilityRole="progressbar">
      <View style={[styles.bone, styles.heading]} />
      <View style={styles.bone} />
      <View style={[styles.bone, styles.card]} />
      <View style={[styles.bone, styles.card]} />
      <View style={[styles.bone, styles.short]} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 10, marginTop: space.xxl, padding: space.lg + 2, borderRadius: radius.xl, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border },
  title: { fontFamily: font.uiSemibold, fontSize: 15, lineHeight: 21, color: color.ink },
  body: { fontFamily: font.ui, fontSize: 13, lineHeight: 18, color: color.muted },
  skeleton: { gap: space.md, marginTop: space.xxl },
  bone: { height: 14, borderRadius: 7, backgroundColor: color.skeleton },
  heading: { height: 22, width: '70%', borderRadius: radius.sm },
  card: { height: 64, borderRadius: radius.md },
  short: { width: '60%' },
});
