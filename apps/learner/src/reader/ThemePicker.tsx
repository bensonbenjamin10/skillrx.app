import { color, font, radius, readerTheme, touchTarget, type } from '@skillrx/tokens';
import { RowChevron, Switch } from '@skillrx/ui';
import { useRef } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReaderTheme, type ThemePref } from './theme';

const CHOICES = [
  { id: 'paper', label: 'Paper' },
  { id: 'white', label: 'White' },
  { id: 'night', label: 'Night' },
] as const;

/** Where My marks waits for the menu to be gone before it opens. */
const WAITS = Platform.OS === 'ios' || Platform.OS === 'web';
/** The web's click on a plain View (not in the apps' View props, so typed loosely). */
const WEB_CLICK = (onClick: () => void): object => ({ onClick });

/**
 * The Aa menu (board "Reader, night"): Paper, White or Night, kept on this device. Until the doctor picks one, the
 * reader follows the device's dark mode; tapping that line goes back to it. A modal, like the explanation sheet: a
 * screen reader stays inside it, focus moves into it on the web, and Escape, Back or a tap outside closes it. Under the
 * themes, the door to My marks (board AaMenuPhone): "My marks (5)", the one way to them on a phone. The menu closes
 * first; My marks opens once it has gone. In the apps with the pen (boards AaMenuTablet, AaMenuPhone, PenStates), "Draw
 * with a finger" at every size: on, the pen's tools open and one finger draws, two scroll; off, a finger scrolls again.
 * On a tablet where a pen has been used, its line says why it is off (board PenTouch, `fingerLine`).
 */
export function ThemePicker({ open, pref, onPick, onClose, marks, pen }: { open: boolean; pref: ThemePref; onPick: (p: ThemePref) => void; onClose: () => void; marks?: { label: string; onOpen: () => void }; pen?: { on: boolean; onChange: (on: boolean) => void; sub?: string } }) {
  const t = useReaderTheme();
  const { top } = useSafeAreaInsets();
  // My marks opens once this menu has gone. iOS drops a modal presented while another is still dismissing (a phone's
  // My marks is a sheet); on the web the menu hands the keyboard back as it goes, which would take it from My marks.
  const after = useRef<(() => void) | null>(null);
  const openMarks = () => {
    if (!marks) return;
    if (WAITS) after.current = marks.onOpen;
    onClose();
    if (!WAITS) marks.onOpen();
  };
  const dismissed = () => {
    const next = after.current;
    after.current = null;
    if (next) setTimeout(next, 0);
  };
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} onDismiss={dismissed}>
      {/* A tap outside closes. On the web this is a plain click target, as the Sheet's scrim is: a button here took the
          keyboard as the menu opened, and Enter closed it. Now the menu opens on its first theme; Esc closes from the keys. */}
      {Platform.OS === 'web' ? (
        <View {...WEB_CLICK(onClose)} style={[StyleSheet.absoluteFill, styles.outside]} />
      ) : (
        <Pressable accessibilityLabel="Close the theme menu" onPress={onClose} style={StyleSheet.absoluteFill} />
      )}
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
        {marks ? (
          <Pressable accessibilityRole="menuitem" onPress={openMarks} style={({ pressed }) => [styles.door, { borderTopColor: t.sheetBorder }, pressed && styles.pressed]}>
            <Text style={[styles.doorText, { color: t.ink }]}>{marks.label}</Text>
            <RowChevron />
          </Pressable>
        ) : null}
        {pen ? (
          <Pressable accessibilityRole="switch" accessibilityState={{ checked: pen.on }} accessibilityLabel="Draw with a finger" accessibilityHint={pen.sub ?? 'One finger draws, two scroll'} onPress={() => pen.onChange(!pen.on)} style={({ pressed }) => [styles.door, { borderTopColor: t.sheetBorder }, pressed && styles.pressed]}>
            <View style={styles.grow}>
              <Text style={[styles.doorText, { color: t.ink }]}>Draw with a finger</Text>
              <Text style={[styles.sub, { color: t.muted }]}>{pen.sub ?? 'One finger draws, two scroll'}</Text>
            </View>
            <Switch value={pen.on} colors={{ on: t.teal, off: t.muted, thumb: t.surface }} />
          </Pressable>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  outside: { cursor: 'pointer' },
  menu: { position: 'absolute', right: 16, width: 280, borderWidth: 1, borderRadius: radius.lg, padding: 12, gap: 8, shadowColor: color.ink, shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  label: { fontFamily: font.uiSemibold, fontSize: type.small.size },
  row: { flexDirection: 'row', gap: 6 },
  chip: { flex: 1, minHeight: touchTarget, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingVertical: 6, gap: 4 },
  swatch: { width: 30, height: 20, borderRadius: radius.xs, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  sample: { fontFamily: font.note, fontSize: type.small.size, lineHeight: type.small.size + 2 },
  chipText: { fontFamily: font.ui, fontSize: type.caption.size },
  on: { fontFamily: font.uiSemibold },
  auto: { minHeight: touchTarget, justifyContent: 'center' },
  door: { minHeight: touchTarget + 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, marginTop: 4, paddingTop: 4 },
  doorText: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  pressed: { opacity: 0.6 },
  grow: { flex: 1 },
  sub: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
  autoText: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
