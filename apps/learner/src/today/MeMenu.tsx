import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button, CloseButton, useDialogLayout } from '@skillrx/ui';
import { router } from 'expo-router';
import { useRef } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSession } from '../session/context';
import { MenuRow } from './MenuRow';

/**
 * Me, for now: who is signed in, change the goal (the switch, R1-10), the daily reminder, and sign out. A list sheet
 * from the bottom on phones and a dialog on tablet and web (the layout seam's dialog); Sign out is the destructive row.
 * Tapping outside or Close dismisses it.
 */
export function MeMenu({ open, name, onClose, onChangeGoal }: { open: boolean; name: string | null; onClose: () => void; onChangeGoal: () => void }) {
  const { signOut } = useSession();
  const { kind, width } = useDialogLayout();
  const insets = useSafeAreaInsets();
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
  const sheet = kind === 'sheet';
  return (
    <Modal visible={open} transparent animationType={sheet ? 'slide' : 'fade'} onRequestClose={onClose} onDismiss={dismissed}>
      <View style={[styles.scrim, sheet ? styles.bottom : styles.center]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        <View style={[sheet ? styles.sheet : styles.dialog, { width }, { paddingBottom: space.xl + (sheet ? insets.bottom : 0) }]} accessibilityViewIsModal>
          <CloseButton onPress={onClose} inset={12} />
          <Text accessibilityRole="header" style={styles.title}>{name ?? 'Your account'}</Text>
          <Text style={styles.body}>Signed in on this device.</Text>
          <View style={styles.list}>
            <MenuRow label="Change my goal" detail="Stage, exam, date or daily time" onPress={() => closeThen(onChangeGoal)} />
            <View style={styles.rule} />
            <MenuRow
              label="Reminder"
              detail="When Rx reminds you each day"
              onPress={() => {
                onClose();
                router.push('/reminder');
              }}
            />
            <View style={styles.rule} />
            <MenuRow
              label="Sign out"
              destructive
              onPress={() => {
                onClose();
                void signOut();
              }}
            />
          </View>
          <Button label="Close" variant="link" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: color.scrim },
  bottom: { justifyContent: 'flex-end', alignItems: 'center' },
  center: { justifyContent: 'center', alignItems: 'center' },
  sheet: { backgroundColor: color.surface, borderTopLeftRadius: radius.xxl, borderTopRightRadius: radius.xxl, paddingTop: space.xxl, paddingHorizontal: space.xl, gap: space.xs },
  dialog: { backgroundColor: color.surface, borderRadius: radius.xxl, padding: space.xxl, gap: space.xs },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink, paddingRight: 40 },
  body: { fontFamily: font.ui, fontSize: type.label.size, color: color.muted },
  list: { marginTop: space.md, marginBottom: space.lg },
  rule: { height: 1, backgroundColor: color.border },
});
