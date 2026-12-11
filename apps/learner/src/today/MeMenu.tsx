import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button, useLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import { useRef } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSession } from '../session/context';

/**
 * Me, for now: who is signed in, change the goal (the switch, R1-10), the daily reminder, and sign out. A small card
 * over the screen; tapping outside or Close dismisses it.
 */
export function MeMenu({ open, name, onClose, onChangeGoal }: { open: boolean; name: string | null; onClose: () => void; onChangeGoal: () => void }) {
  const { signOut } = useSession();
  const { contentWidth } = useLayout('form');
  // iOS drops a modal presented while another is still dismissing: open the switch once Me has gone (onDismiss, iOS
  // only). Android and web present it straight after closing.
  const afterDismiss = useRef<(() => void) | null>(null);
  const closeThen = (next: () => void) => {
    if (Platform.OS === 'ios') afterDismiss.current = next;
    onClose();
    if (Platform.OS !== 'ios') next();
  };
  const dismissed = () => {
    const next = afterDismiss.current;
    afterDismiss.current = null;
    next?.();
  };
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} onDismiss={dismissed}>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close">
        <Pressable style={[styles.card, { width: contentWidth }]} accessibilityViewIsModal onPress={() => undefined}>
          <Text accessibilityRole="header" style={styles.title}>{name ?? 'Your account'}</Text>
          <Text style={styles.body}>Signed in on this device.</Text>
          <View style={styles.actions}>
            <Button
              label="Change my goal"
              variant="link"
              onPress={() => closeThen(onChangeGoal)}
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
  title: { fontFamily: font.heading, fontSize: type.title.size, color: color.ink },
  body: { fontFamily: font.ui, fontSize: type.label.size, color: color.muted },
  actions: { marginTop: space.md, gap: space.xs },
});
