import { color, font, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { Platform, StyleSheet, Text, View } from 'react-native';

/**
 * The list is the last one seen: offline, or a refresh that failed (board StateLibraryOffline). One quiet grey band across
 * the page, with the way to try again; the list stays under it.
 */
export function LibraryStrip({ strip, onPress, gutter = 20 }: { strip: { line: string; action: string } | null; onPress: () => void; gutter?: number }) {
  if (!strip) return null;
  return (
    <View style={[styles.band, { paddingLeft: gutter, paddingRight: gutter - space.sm }]} {...(Platform.OS === 'web' ? { role: 'status' as const } : { accessibilityLiveRegion: 'polite' as const })}>
      <Text style={styles.text}>{strip.line}</Text>
      <Button variant="link" label={strip.action} onPress={onPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  band: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: color.meterTint },
  text: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
});
