import { font, type } from '@skillrx/tokens';
import { CloseButton, RxMark, announceProps } from '@skillrx/ui';
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';

const WEB = Platform.OS === 'web';

/**
 * Ask Rx's header (board Rx2SuggestPhone): Rx's mark, which shows when Rx is reading, the title, and one line that says
 * what Rx is doing in words ("Answers only from your notes", "Reading: The four causes"). The ✕ only closes.
 * `spoken`: what a screen reader is told as the conversation moves (what Rx reads, then how the turn ended), once per
 * change: the web's one live region, unseen; in the apps it is spoken.
 */
export function RxHeader({ line, spoken, reading, onClose }: { line: string; spoken: string; reading: boolean; onClose: () => void }) {
  const t = useReaderTheme();
  useEffect(() => {
    if (!WEB && spoken) AccessibilityInfo.announceForAccessibility(spoken);
  }, [spoken]);
  return (
    <View style={styles.row}>
      <RxMark size={32} state={reading ? 'reading' : 'idle'} tint={t.teal} onTint={t.onAccent} />
      <View style={styles.words}>
        <Text accessibilityRole="header" aria-level={2} style={[styles.title, { color: t.ink }]}>Ask Rx</Text>
        <Text style={[styles.line, { color: t.muted }]}>{line}</Text>
        {WEB ? <Text style={styles.unseen} {...announceProps('status', true)}>{spoken}</Text> : null}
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
  // Read, not seen: it takes no room and no pointer.
  unseen: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0, pointerEvents: 'none' },
});
