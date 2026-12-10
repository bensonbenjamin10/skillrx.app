import { color, font, radius, space } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { useSession } from './session/context';

/**
 * SCAFFOLDING until R1-01 (onboarding) lands: after sign-in the doctor lands back on Welcome and sees this, so the
 * sign-in flow has a visible end and a way out. R1-01 replaces it with the "Where you stand" step.
 */
export function SignedInNote() {
  const { doctor, signOut } = useSession();
  return (
    <View style={styles.box} accessibilityRole="summary">
      <Text style={styles.title}>{doctor?.isNew ? "You're in. Welcome to SkillRx." : "You're signed in."}</Text>
      <Text style={styles.body}>Setting up your path comes next.</Text>
      <Button label="Sign out" variant="link" onPress={() => void signOut()} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.xs, padding: space.lg, borderRadius: radius.lg, backgroundColor: color.tealTint },
  title: { fontFamily: font.uiSemibold, fontSize: 16, color: color.tealText },
  body: { fontFamily: font.ui, fontSize: 14, lineHeight: 20, color: color.textSecondary },
});
