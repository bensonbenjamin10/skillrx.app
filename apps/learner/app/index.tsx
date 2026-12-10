import { color, font, radius, space } from '@skillrx/tokens';
import { Button, Screen } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { WelcomeDemo } from '../src/WelcomeDemo';

/**
 * Spine step 1, Welcome (Claude Design board "1 Welcome", approved 10 Dec 2026).
 * Sign-up (step 2) is LEDGER R0-005; until it lands, the actions are shown but disabled rather than pointing nowhere.
 */
export default function Welcome() {
  const signUpReady = false; // R0-005
  return (
    <Screen
      kind="form"
      footer={
        <View style={styles.actions}>
          <Button label="Get started" onPress={() => undefined} disabled={!signUpReady} />
          <Button label="I already have an account" variant="link" onPress={() => undefined} disabled={!signUpReady} />
          <Text style={styles.small}>Free to start · no card needed · for students, residents and practising doctors</Text>
        </View>
      }
    >
      <View style={styles.brand}>
        <View style={styles.mark}><Text style={styles.markText}>Rx</Text></View>
        <Text style={styles.name}>SkillRx</Text>
      </View>
      <Text accessibilityRole="header" style={styles.headline}>Your daily prescription for learning medicine.</Text>
      <Text style={styles.lede}>
        Standard textbooks, turned into short notes with questions built in. Tell us your stage and your exam, and Rx plans a
        little every day.
      </Text>
      <WelcomeDemo />
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.xxl, marginBottom: space.xxxl },
  mark: { width: 36, height: 36, borderRadius: 10, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  markText: { color: color.onAccent, fontFamily: font.headingBold, fontSize: 13 },
  name: { fontFamily: font.headingBold, fontSize: 20, color: color.ink },
  headline: { fontFamily: font.heading, fontSize: 30, lineHeight: 36, color: color.ink, marginBottom: space.md },
  lede: { fontFamily: font.ui, fontSize: 16, lineHeight: 24, color: color.textSecondary, marginBottom: space.xxl },
  actions: { gap: space.sm, paddingHorizontal: 0, borderRadius: radius.md },
  small: { fontFamily: font.ui, fontSize: 13, lineHeight: 18, color: color.muted, textAlign: 'center' },
});
