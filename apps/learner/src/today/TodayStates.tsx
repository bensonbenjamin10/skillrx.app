import { color, font, radius, space } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import type { TodayFailure } from './useToday';

/**
 * Today before the plan is in (board "States"): the shapes of the header and the session card while loading, never a
 * spinner; offline or a failure with Try again; and a finished doctor whose goal can no longer be planned (a stage or
 * exam the catalogue retired), who changes it through the switch.
 */
export function TodayStates({ failure, onRetry, onUpdateGoal }: { failure: TodayFailure | null; onRetry: () => void; onUpdateGoal?: () => void }) {
  if (onUpdateGoal)
    return (
      <View style={styles.box} accessibilityRole="alert">
        <Text style={styles.title}>Your goal needs an update.</Text>
        <Text style={styles.body}>Part of your goal is no longer offered. Choose again and Rx re-plans your path; your reading and cards stay.</Text>
        <Button label="Update my goal" onPress={onUpdateGoal} />
      </View>
    );
  if (!failure)
    return (
      <View style={styles.bones} accessibilityRole="progressbar" accessibilityLabel="Loading today's plan">
        <View style={[styles.bone, styles.short]} />
        <View style={[styles.bone, styles.big]} />
        <View style={[styles.bone, styles.session]} />
        <View style={[styles.bone, styles.week]} />
      </View>
    );
  const offline = failure.kind === 'offline';
  return (
    <View style={styles.box} accessibilityRole="alert">
      <Text style={styles.title}>{offline ? "You're offline." : "Couldn't load today's plan."}</Text>
      <Text style={styles.body}>
        {offline
          ? 'Your place in every note and your answers are kept. Check your connection and try again.'
          : `Something went wrong on our side. Try again.${failure.ref ? ` (Ref ${failure.ref})` : ''}`}
      </Text>
      <Button label="Try again" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  bones: { gap: space.md, paddingTop: space.sm },
  bone: { backgroundColor: color.skeleton, borderRadius: 7 },
  short: { height: 14, width: '50%' },
  big: { height: 36, width: '40%', borderRadius: radius.sm },
  session: { height: 260, borderRadius: 20 },
  week: { height: 90, borderRadius: 16 },
  box: { gap: 10, marginTop: space.xxl, padding: 18, borderRadius: radius.xl, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border },
  title: { fontFamily: font.uiSemibold, fontSize: 15, lineHeight: 21, color: color.ink },
  body: { fontFamily: font.ui, fontSize: 13, lineHeight: 18, color: color.muted },
});
