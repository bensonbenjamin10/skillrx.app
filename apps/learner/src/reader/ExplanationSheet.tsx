import { font, touchTarget, type } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSheetLayout } from '@skillrx/ui';
import { useReaderTheme } from './theme';

/**
 * The explanation as a bottom sheet over the note on phones (board "Explain"): the note stays where it was beneath a
 * scrim, so closing it ("Keep reading", the ✕, a tap on the scrim, Back) returns the doctor to the same line. On a
 * tablet without room for the side panel it is centred and at most 640 wide (round 2, A17), from the layout seam.
 */
export function ExplanationSheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const t = useReaderTheme();
  const sheet = useSheetLayout();
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.fill}>
        <Pressable accessibilityLabel="Close and keep reading" onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: t.scrim }]} />
        <SafeAreaView edges={['bottom']} style={[styles.sheet, { backgroundColor: t.sheet, width: sheet.width }, sheet.centred && styles.centred]}>
          <View style={styles.handleRow}>
            <View style={[styles.handle, { backgroundColor: t.control }]} />
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Close and keep reading" onPress={onClose} style={styles.close}>
            <Text style={[styles.x, { color: t.secondary }]}>✕</Text>
          </Pressable>
          <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end' },
  sheet: { maxHeight: '86%', borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  centred: { alignSelf: 'center' },
  handleRow: { alignItems: 'center', paddingTop: 8, paddingBottom: 2 },
  handle: { width: 36, height: 5, borderRadius: 3 },
  close: { position: 'absolute', top: 10, right: 8, width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  x: { fontFamily: font.ui, fontSize: type.lead.size },
  content: { paddingTop: 6, paddingHorizontal: 20, paddingBottom: 24 },
});
