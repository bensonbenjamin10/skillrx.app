import { color, font, radius, space } from '@skillrx/tokens';
import { Button, Screen } from '@skillrx/ui';
import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useSession } from '../src/session/context';
import { SignedInNote } from '../src/SignedInNote';
import { WelcomeDemo } from '../src/WelcomeDemo';

/** The actions under Welcome: sign in when signed out; a retry when the server can't be reached. */
function footerFor(status: ReturnType<typeof useSession>['status'], retry: () => void) {
  if (status === 'loading') return <ActivityIndicator color={color.teal} accessibilityLabel="Loading" />;
  if (status === 'signedIn') return <SignedInNote />;
  if (status === 'unreachable')
    return (
      <View style={styles.actions}>
        <Text style={styles.small}>We couldn't reach SkillRx. Check your connection.</Text>
        <Button label="Try again" onPress={retry} />
      </View>
    );
  return (
    <View style={styles.actions}>
      <Button label="Get started" onPress={() => router.push('/sign-in')} />
      <Button label="I already have an account" variant="link" onPress={() => router.push('/sign-in')} />
      <Text style={styles.small}>Free to start · no card needed · for students, residents and practising doctors</Text>
    </View>
  );
}

/**
 * Spine step 1, Welcome (Claude Design board "1 Welcome", approved 10 Dec 2026). Both actions lead to sign-in: the
 * WhatsApp code signs in an existing doctor or creates a new one, so there is one door.
 */
export default function Welcome() {
  const { status, retry } = useSession();
  return (
    <Screen kind="form" footer={footerFor(status, retry)}>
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
