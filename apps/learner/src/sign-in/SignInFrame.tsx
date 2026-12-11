import { color, font, space, touchTarget, type } from '@skillrx/tokens';
import { Screen, useLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SetupAside } from '../onboarding/SetupAside';

/**
 * The frame both sign-in steps share (boards "Your WhatsApp number", "Sign in (tablet)", "Sign in (web)"):
 * phone edge to edge with a back arrow; tablet a white card under a brand bar; web the dark side panel beside it.
 */
export function SignInFrame({ children, holdBack = false }: { children: ReactNode; holdBack?: boolean }) {
  const { layoutClass } = useLayout('form', true);
  // While a code is being checked (and the doctor's step loaded), Back would land a signed-in doctor on Welcome.
  const back = () => {
    if (holdBack) return;
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  return (
    <Screen kind="form" card aside={<SetupAside current={0} />}>
      {layoutClass === 'tablet' ? (
        <View style={styles.bar}>
          <View style={styles.brand}>
            <View style={styles.mark}><Text style={styles.markText}>Rx</Text></View>
            <Text style={styles.name}>SkillRx</Text>
          </View>
          <Pressable accessibilityRole="button" onPress={back} disabled={holdBack} style={styles.hit}>
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        </View>
      ) : null}
      {layoutClass === 'phone' ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={back} disabled={holdBack} style={[styles.hit, styles.arrow]}>
          <Text style={styles.arrowText}>←</Text>
        </Pressable>
      ) : null}
      {layoutClass === 'desktop' ? <View style={styles.desktopTop} /> : null}
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  desktopTop: { height: 72 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.xxl },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  mark: { width: 30, height: 30, borderRadius: 9, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  markText: { color: color.onAccent, fontFamily: font.headingBold, fontSize: type.small.size },
  name: { color: color.ink, fontFamily: font.headingBold, fontSize: type.lead.size },
  hit: { minHeight: touchTarget, minWidth: touchTarget, justifyContent: 'center' },
  backText: { color: color.tealText, fontFamily: font.uiSemibold, fontSize: type.label.size },
  arrow: { marginLeft: -10, alignSelf: 'flex-start', alignItems: 'center' },
  arrowText: { color: color.ink, fontSize: type.title.size },
});
