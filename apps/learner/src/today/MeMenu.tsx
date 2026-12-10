import { color, font, radius, space } from '@skillrx/tokens';
import { Button, useLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSession } from '../session/context';

/**
 * Me, for now: who is signed in, change the goal (the switch screen, R1-10, replaces it), the daily reminder, and
 * sign out. A small card
 * over the screen; tapping outside or Close dismisses it.
 */
export function MeMenu({ open, name, onClose }: { open: boolean; name: string | null; onClose: () => void }) {
  const { signOut } = useSession();
  const { contentWidth } = useLayout('form');
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close">
        <Pressable style={[styles.card, { width: contentWidth }]} accessibilityViewIsModal onPress={() => undefined}>
          <Text accessibilityRole="header" style={styles.title}>{name ?? 'Your account'}</Text>
          <Text style={styles.body}>Signed in on this device.</Text>
          <View style={styles.actions}>
            <Button
              label="Change my goal"
              variant="link"
              onPress={() => {
                onClose();
                router.push('/onboarding/goal');
              }}
            />
            <Button
              label="Reminder"
              variant="link"
              onPress={() => {
                onClose();
                router.push('/reminder');
              }}
            />
            <Button
              label="Sign out"
              variant="link"
              onPress={() => {
                onClose();
                void signOut();
              }}
            />
            <Button label="Close" onPress={onClose} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: color.scrim, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: color.surface, borderRadius: radius.xl, padding: space.xl, gap: space.sm },
  title: { fontFamily: font.heading, fontSize: 20, color: color.ink },
  body: { fontFamily: font.ui, fontSize: 14, color: color.muted },
  actions: { marginTop: space.md, gap: space.xs },
});
