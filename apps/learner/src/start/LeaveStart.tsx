import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSession } from '../session/context';

/**
 * Signed in with no plan yet (a new number met at "I have an account", board OP17): the opening's way out, as the old
 * setup had it (round 2, A09): sign out, asked first, and deletion (no Me before the plan is saved; D-55, rule 9a).
 */
export function LeaveStart({ onStay }: { onStay: () => void }) {
  const { signOut } = useSession();
  const [signingOut, setSigningOut] = useState(false);
  const leave = () => {
    setSigningOut(true);
    void signOut().catch(() => setSigningOut(false));
  };
  return (
    <View style={styles.box} accessibilityRole="alert">
      <Text style={styles.text}>Sign out and use another number? Your plan isn’t saved yet.</Text>
      <View style={styles.row}>
        <Button size="md" variant="secondary" label="Stay" disabled={signingOut} onPress={onStay} style={styles.half} />
        <Button size="md" label={signingOut ? 'Signing out…' : 'Sign out'} busy={signingOut} disabled={signingOut} onPress={leave} style={styles.half} />
      </View>
      <Button variant="link" label="Delete my account" disabled={signingOut} onPress={() => router.push('/delete-account')} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: space.lg, gap: space.md, padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: color.border, backgroundColor: color.surface },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.text },
  row: { flexDirection: 'row', gap: space.sm },
  half: { flex: 1 },
});
