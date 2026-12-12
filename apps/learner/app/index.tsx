import { color, font, radius, space, type } from '@skillrx/tokens';
import { BONES, Button, RxMark, Screen, Skeleton, useLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSession } from '../src/session/context';
import { Resume } from '../src/onboarding/Resume';
import { Unreachable } from '../src/states/Unreachable';
import { WelcomeDemo } from '../src/WelcomeDemo';

/** The actions under Welcome: sign in when signed out; a signed-in doctor resumes setup or goes home. */
function footerFor(status: ReturnType<typeof useSession>['status']) {
  if (status === 'loading') return <Skeleton bones={BONES.actions} label="Loading" />;
  if (status === 'signedIn') return <Resume />;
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
  const { status } = useSession();
  // On the card (tablet and web) its padding is the brand row's top margin: no second gap above it (round 4, R4-10).
  const carded = useLayout('form').layoutClass !== 'phone';
  // No answer from SkillRx: whether this doctor is signed in is not known yet, so the offline state, never Welcome.
  if (status === 'unreachable') return <Unreachable shell={{ kind: 'welcome' }} />;
  return (
    <Screen kind="form" card footer={footerFor(status)}>
      <View style={[styles.brand, carded && styles.brandCarded]}>
        <RxMark size={32} />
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
  brandCarded: { marginTop: 0, marginBottom: space.xxl },
  name: { fontFamily: font.headingBold, fontSize: type.lead.size, color: color.ink },
  headline: { fontFamily: font.heading, fontSize: type.display.size, lineHeight: type.display.line, color: color.ink, marginBottom: space.md },
  lede: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary, marginBottom: space.xxl },
  actions: { gap: space.sm, paddingHorizontal: 0, borderRadius: radius.md },
  small: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, textAlign: 'center' },
});
