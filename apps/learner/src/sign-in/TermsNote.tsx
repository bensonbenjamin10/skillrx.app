import { color, font, type } from '@skillrx/tokens';
import { Linking, StyleSheet, Text } from 'react-native';
import { PRIVACY_LINK, TERMS_AND, TERMS_LEAD, TERMS_LINK, termsPieces } from '../me/ad/copy';
import { useSignInChoice } from '../me/ad/signInChoice';
import { PRIVACY_URL } from './useTerms';

/**
 * The consent line under both sign-in steps (boards AdOnSignIn*, D-70). The links open the exact terms version that
 * verify will send; "See what is shared, or turn it off" opens the ad measurement notice. What she agrees to and that
 * link come first, so both are in view above a phone's keyboard. Once she has turned it off the line says so.
 */
export function TermsNote({ termsUrl, lead, onNotice, disabled }: { termsUrl: string; lead?: string; onNotice: () => void; disabled?: boolean }) {
  const { allowed } = useSignInChoice();
  const words = termsPieces(allowed);
  const notice = (
    // While the code is being checked the choice is already on its way: the notice cannot change it then (review M1).
    <Text accessibilityRole="link" accessibilityState={{ disabled: !!disabled }} style={[styles.link, disabled && styles.off]} onPress={disabled ? undefined : onNotice}>
      {words.notice}
    </Text>
  );
  return (
    <Text style={styles.text}>
      {lead ? `${lead} ` : ''}
      {TERMS_LEAD}
      <Text accessibilityRole="link" style={styles.link} onPress={() => void Linking.openURL(termsUrl)}>{TERMS_LINK}</Text>
      {TERMS_AND}
      <Text accessibilityRole="link" style={styles.link} onPress={() => void Linking.openURL(PRIVACY_URL)}>{PRIVACY_LINK}</Text>
      {words.after}
      {notice}
      {words.end}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  link: { color: color.tealText, textDecorationLine: 'underline' },
  off: { color: color.muted },
});
