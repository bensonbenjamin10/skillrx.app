import { color, font, type } from '@skillrx/tokens';
import { Linking, StyleSheet, Text } from 'react-native';
import { useSignInChoice } from '../me/ad/signInChoice';
import { PRIVACY_URL } from './useTerms';

/**
 * The consent line under both sign-in steps (boards AdOnSignIn*, D-70). The links open the exact terms version that
 * verify will send; "See what is shared, or turn it off" opens the ad measurement notice. What she agrees to and that
 * link come first, so both are in view above a phone's keyboard. Once she has turned it off the line says so.
 */
export function TermsNote({ termsUrl, lead, onNotice, disabled }: { termsUrl: string; lead?: string; onNotice: () => void; disabled?: boolean }) {
  const { allowed } = useSignInChoice();
  const notice = (
    // While the code is being checked the choice is already on its way: the notice cannot change it then (review M1).
    <Text accessibilityRole="link" accessibilityState={{ disabled: !!disabled }} style={[styles.link, disabled && styles.off]} onPress={disabled ? undefined : onNotice}>
      {allowed ? 'See what is shared, or turn it off' : 'See what is shared, or turn it on'}
    </Text>
  );
  return (
    <Text style={styles.text}>
      {lead ? `${lead} ` : ''}By continuing you agree to the{' '}
      <Text accessibilityRole="link" style={styles.link} onPress={() => void Linking.openURL(termsUrl)}>Terms</Text> and{' '}
      <Text accessibilityRole="link" style={styles.link} onPress={() => void Linking.openURL(PRIVACY_URL)}>{'Privacy\u00a0policy'}</Text>
      {allowed ? (
        <>
          , and to ad measurement: SkillRx tells Meta and Google when you sign up, finish your first note, pay or get a refund. {notice}. Your
          number is used for sign-in, the reminders you choose and ad measurement.
        </>
      ) : (
        <>
          . Ad measurement is off: the app sends Meta and Google nothing for ads. {notice}. Your number is used for sign-in and the reminders you
          choose.
        </>
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  link: { color: color.tealText, textDecorationLine: 'underline' },
  off: { color: color.muted },
});
