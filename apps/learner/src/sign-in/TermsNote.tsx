import { color, font, type } from '@skillrx/tokens';
import { Linking, StyleSheet, Text } from 'react-native';
import { PRIVACY_URL } from './useTerms';

/** The consent line under both sign-in steps. The links open the exact terms version that verify will send. */
export function TermsNote({ termsUrl, lead }: { termsUrl: string; lead?: string }) {
  return (
    <Text style={styles.text}>
      {lead ? `${lead} ` : ''}By continuing you agree to the{' '}
      <Text accessibilityRole="link" style={styles.link} onPress={() => void Linking.openURL(termsUrl)}>Terms</Text> and{' '}
      <Text accessibilityRole="link" style={styles.link} onPress={() => void Linking.openURL(PRIVACY_URL)}>Privacy policy</Text>.
      Your number is only for sign-in and the reminders you choose.
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  link: { color: color.tealText, textDecorationLine: 'underline' },
});
