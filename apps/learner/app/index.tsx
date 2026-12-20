import { color, font, space, type } from '@skillrx/tokens';
import { BONES, RxMark, Screen, Skeleton, useCarded } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { useSession } from '../src/session/context';
import { Resume } from '../src/onboarding/Resume';
import { StageScreen } from '../src/start/StageScreen';
import { Unreachable } from '../src/states/Unreachable';

/**
 * Spine step 1. Signed out, the opening's first question (ADR-0034, board OP1): she sees her plan before she signs up.
 * While the session is read, and for a signed-in doctor on the way to their step, only the brand and a quiet loading
 * shape: neither turns into a different page when the answer comes.
 */
export default function Start() {
  const { status } = useSession();
  // On the card (tablet and web) its padding is the brand row's top margin: no second gap above it (round 4, R4-10).
  const carded = useCarded('form');
  // No answer from SkillRx: whether this doctor is signed in is not known yet, so the offline state, never the opening.
  if (status === 'unreachable') return <Unreachable shell={{ kind: 'welcome' }} />;
  if (status === 'signedOut') return <StageScreen />;
  return (
    <Screen kind="form" card footer={status === 'signedIn' ? <Resume /> : <Skeleton bones={BONES.actions} label="Loading" />}>
      <View style={[styles.brand, carded && styles.brandCarded]}>
        <RxMark size={32} />
        <Text style={styles.name}>SkillRx</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.xxl },
  brandCarded: { marginTop: 0 },
  name: { fontFamily: font.headingBold, fontSize: type.lead.size, color: color.ink },
});
