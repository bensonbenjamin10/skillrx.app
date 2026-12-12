import { color, font, radius, readerTheme, touchTarget, type } from '@skillrx/tokens';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReaderTheme, type ThemePref } from './theme';

const CHOICES = [
  { id: 'paper', label: 'Paper' },
  { id: 'white', label: 'White' },
  { id: 'night', label: 'Night' },
] as const;

/**
 * The Aa menu (board "Reader, night"): Paper, White or Night, kept on this device. Until the doctor picks one, the
 * reader follows the device's dark mode; tapping that line goes back to it. A modal, like the explanation sheet: a
 * screen reader stays inside it, focus moves into it on the web, and Escape, Back or a tap outside closes it.
 */
export function ThemePicker({ open, pref, onPick, onClose }: { open: boolean; pref: ThemePref; onPick: (p: ThemePref) => void; onClose: () => void }) {
  const t = useReaderTheme();
  const { top } = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable accessibilityLabel="Close the theme menu" onPress={onClose} style={StyleSheet.absoluteFill} />
      <View accessibilityViewIsModal accessibilityRole="menu" accessibilityLabel="Reading theme" style={[styles.menu, { top: top + 60, backgroundColor: t.sheet, borderColor: t.sheetBorder }]}>
        <Text style={[styles.label, { color: t.muted }]}>Reading theme</Text>
        <View style={styles.row}>
          {CHOICES.map((c) => {
            const swatch = readerTheme[c.id];
            const on = pref === c.id;
            return (
              <Pressable
                key={c.id}
                accessibilityRole="menuitem"
                accessibilityState={{ selected: on }}
                onPress={() => onPick(c.id)}
                style={[styles.chip, { backgroundColor: on ? t.tealTint : t.sheet, borderColor: on ? t.teal : t.sheetBorder, borderWidth: on ? 2 : 1 }]}
              >
                {/*
                  Every chip is drawn alike, with a small sample of its page: "Aa" in its ink, square-cornered and in the
                  same ring for all three. A round dot read as a radio, and the dark one as the chosen radio (A23).
                */}
                <View style={[styles.swatch, { backgroundColor: swatch.page, borderColor: t.sheetBorder }]}>
                  <Text style={[styles.sample, { color: swatch.ink }]}>Aa</Text>
                </View>
                <Text style={[styles.chipText, { color: on ? t.tealText : t.ink }, on && styles.on]}>{on ? `✓ ${c.label}` : c.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Pressable accessibilityRole="menuitem" accessibilityState={{ selected: pref === 'auto' }} onPress={() => onPick('auto')} style={styles.auto}>
          <Text style={[styles.autoText, { color: pref === 'auto' ? t.tealText : t.muted }]}>
            {pref === 'auto' ? '✓ ' : ''}Auto (matches device)
          </Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  menu: { position: 'absolute', right: 16, width: 240, borderWidth: 1, borderRadius: radius.lg, padding: 12, gap: 8, shadowColor: color.ink, shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  label: { fontFamily: font.uiSemibold, fontSize: type.small.size },
  row: { flexDirection: 'row', gap: 6 },
  chip: { flex: 1, minHeight: touchTarget, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingVertical: 6, gap: 4 },
  swatch: { width: 30, height: 20, borderRadius: radius.xs, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  sample: { fontFamily: font.note, fontSize: type.small.size, lineHeight: type.small.size + 2 },
  chipText: { fontFamily: font.ui, fontSize: type.caption.size },
  on: { fontFamily: font.uiSemibold },
  auto: { minHeight: touchTarget, justifyContent: 'center' },
  autoText: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
