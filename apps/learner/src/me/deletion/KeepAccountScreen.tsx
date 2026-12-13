import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button, Screen } from '@skillrx/ui';
import { Redirect } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { noAnswerLine } from '../../onboarding/errors';
import { StateView } from '../../onboarding/StateView';
import { BrandRow } from './BrandRow';
import { useKeepAccount } from './useKeepAccount';
import { daysLeftChip, spellDay, spellMoment } from './words';

/**
 * Signed in again before the date (board DeleteHold*, rules 8, 8a, 9): the day asked, the date, the days left, and
 * one line on what each button does. "Keep my account" cancels the request and goes on to Today with a toast; "Sign
 * out" leaves it standing. Nothing else in the app opens while the request stands (the gate in SignedInOnly).
 */
export function KeepAccountScreen() {
  const { request, readFailed, retryRead, keep, keeping, problem, leave, leaving } = useKeepAccount();
  // Not held (kept on another device, or opened by hand): the doctor's own step.
  if (request === null) return <Redirect href="/" />;
  if (request === undefined)
    return (
      <Screen kind="form" card>
        <StateView error={readFailed ? noAnswerLine() : null} onRetry={retryRead} />
      </Screen>
    );
  const footer = (
    <View style={styles.footer}>
      {problem ? <Text style={styles.error} accessibilityRole="alert">{problem}</Text> : null}
      <Button label={keeping ? 'Keeping…' : 'Keep my account'} busy={keeping} disabled={leaving} onPress={() => void keep()} />
      <Button label="Sign out" variant="link" disabled={keeping || leaving} onPress={leave} />
    </View>
  );
  return (
    <Screen kind="form" card footer={footer}>
      <BrandRow />
      <Text accessibilityRole="header" style={styles.h1}>Keep your account?</Text>
      <Text style={styles.lede}>
        You asked to delete it on {spellMoment(request.requestedAt)}. It is deleted for good on{' '}
        <Text style={styles.strong}>{spellDay(request.dueOn)}</Text>.
      </Text>
      <View style={styles.chip}>
        <Text style={styles.chipText}>{daysLeftChip(request.daysLeft)}</Text>
      </View>
      <Text style={styles.body}>Keep it, and nothing is deleted: your reminders come back on. Sign out, and it is still deleted on that date.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, letterSpacing: -0.3, color: color.ink },
  lede: { marginTop: space.sm, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  strong: { fontFamily: font.uiSemibold, color: color.ink },
  chip: { alignSelf: 'flex-start', marginTop: space.lg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, borderWidth: 1, borderColor: color.control },
  chipText: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, color: color.textSecondary },
  body: { marginTop: space.lg, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  footer: { gap: 6 },
  error: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.danger, textAlign: 'center' },
});
