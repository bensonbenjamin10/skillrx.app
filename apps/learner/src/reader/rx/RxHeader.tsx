import { font, type } from '@skillrx/tokens';
import { CloseButton, RxMark, announceProps } from '@skillrx/ui';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';

/**
 * Ask Rx's header (board Rx2SuggestPhone): Rx's mark, which shows when Rx is reading, the title, and one line that says
 * what Rx is doing in words ("Answers only from your notes", "Reading: The four causes"). The ✕ only closes.
 */
export function RxHeader({ line, reading, onClose }: { line: string; reading: boolean; onClose: () => void }) {
  const t = useReaderTheme();
  return (
    <View style={styles.row}>
      <RxMark size={32} state={reading ? 'reading' : 'idle'} tint={t.teal} onTint={t.onAccent} />
      <View style={styles.words}>
        <Text accessibilityRole="header" aria-level={2} style={[styles.title, { color: t.ink }]}>Ask Rx</Text>
        <Text style={[styles.line, { color: t.muted }]} {...announceProps('status', Platform.OS === 'web')}>{line}</Text>
      </View>
      <CloseButton onPress={onClose} accessibilityLabel="Close Ask Rx" inset={0} color={t.secondary} />
    </View>
  );
}

const styles = StyleSheet.create({
  // The ✕ is 44 square at the row's right edge: the row is as tall, and the words stop short of it.
  row: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 12, paddingRight: 48 },
  words: { flex: 1, minWidth: 0, gap: 1 },
  title: { fontFamily: font.heading, fontSize: type.lead.size, lineHeight: 22 },
  line: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
});
