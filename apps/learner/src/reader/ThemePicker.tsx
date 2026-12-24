import { color, font, radius, readerTheme, touchTarget, type } from '@skillrx/tokens';
import { Sheet, Switch, useReaderLayout } from '@skillrx/ui';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TextSizeRow } from './TextSizeRow';
import { useReaderTheme, type ThemePref } from './theme';

const CHOICES = [
  { id: 'paper', label: 'Paper' },
  { id: 'white', label: 'White' },
  { id: 'night', label: 'Night' },
] as const;

const WEB = Platform.OS === 'web';
/** The web's click on a plain View (not in the apps' View props, so typed loosely). */
const WEB_CLICK = (onClick: () => void): object => ({ onClick });

interface Props {
  open: boolean;
  pref: ThemePref;
  onPick: (p: ThemePref) => void;
  onClose: () => void;
  /** A new text size is about to be drawn: the note holds her line where it is. */
  onSize: (stop: number) => void;
  pen?: { on: boolean; onChange: (on: boolean) => void; sub?: string };
}

/**
 * Text and theme, behind Aa (board ReaderPhoneAa): the note's text size, the page's colour, and whether it follows the
 * device's dark mode; each is kept on this device. A sheet at the foot of a phone, a card under the button on tablet and
 * web, so the note is seen changing beside it. Until the doctor picks a page the reader follows the device. In the apps
 * with the pen, "Draw with a finger" at every size: on, the pen's tools open and one finger draws, two scroll; off, a
 * finger scrolls again. On a tablet where a pen has been used its line says why it is off (board PenTouch). My marks is
 * in the contents.
 */
export function ThemePicker({ open, pref, onPick, onClose, onSize, pen }: Props) {
  const t = useReaderTheme();
  const { top } = useSafeAreaInsets();
  const phone = useReaderLayout().layoutClass === 'phone';
  const drawn = CHOICES.find((c) => readerTheme[c.id] === t)?.id ?? 'paper';
  const auto = pref === 'auto';
  const row = (label: string, on: boolean, toggle: () => void, line?: string, hint?: string) => (
    <Pressable accessibilityRole="switch" accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={label} accessibilityHint={hint} onPress={toggle} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.grow}>
        <Text style={[styles.rowText, { color: t.ink }]}>{label}</Text>
        {line ? <Text style={[styles.line, { color: t.muted }]}>{line}</Text> : null}
      </View>
      <Switch value={on} colors={{ on: t.teal, off: t.muted, thumb: t.surface }} />
    </Pressable>
  );
  const body = (
    <View style={styles.body}>
      <Text accessibilityRole="header" style={[styles.label, { color: t.ink }]}>Text size</Text>
      <TextSizeRow onSize={onSize} />
      <Text accessibilityRole="header" style={[styles.label, styles.page, { color: t.ink }]}>Page</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="Page" style={styles.chips}>
        {CHOICES.map((c) => {
          const on = drawn === c.id;
          const swatch = readerTheme[c.id];
          return (
            <Pressable
              key={c.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              aria-checked={on}
              onPress={() => onPick(c.id)}
              style={[styles.chip, { backgroundColor: swatch.page, borderColor: on ? t.teal : t.control, borderWidth: on ? 2 : 1 }]}
            >
              <Text style={[styles.chipText, { color: swatch.body }]}>{c.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {row(phone && !WEB ? 'Match the phone’s dark mode' : 'Match this device’s dark mode', auto, () => onPick(auto ? drawn : 'auto'))}
      {pen ? (
        <View style={[styles.pen, { borderTopColor: t.track }]}>{row('Draw with a finger', pen.on, () => pen.onChange(!pen.on), pen.sub ?? 'One finger draws, two scroll')}</View>
      ) : null}
    </View>
  );
  if (phone)
    return (
      <Sheet open={open} onClose={onClose} closeLabel="Close" accessibilityLabel="Text and theme" colors={{ surface: t.sheet, scrim: t.scrim, handle: t.control, close: t.secondary }}>
        {body}
      </Sheet>
    );
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      {/* A tap outside closes. On the web this is a plain click target, as the Sheet's scrim is: a button here took the
          keyboard as the menu opened, and Enter closed it. Now it opens on its first control; Esc closes from the keys. */}
      {WEB ? <View {...WEB_CLICK(onClose)} style={[StyleSheet.absoluteFill, styles.outside]} /> : <Pressable accessibilityLabel="Close" onPress={onClose} style={StyleSheet.absoluteFill} />}
      <View accessibilityViewIsModal accessibilityLabel="Text and theme" style={[styles.card, { top: top + 60, backgroundColor: t.sheet, borderColor: t.sheetBorder }]}>
        {body}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  outside: { cursor: 'pointer' },
  card: { position: 'absolute', right: 16, width: 360, borderWidth: 1, borderRadius: radius.xxl, paddingTop: 16, paddingHorizontal: 20, paddingBottom: 8, shadowColor: color.ink, shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  body: { paddingTop: 2 },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, marginBottom: 6 },
  page: { marginTop: 14, marginBottom: 10 },
  chips: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  chip: { flex: 1, minHeight: 60, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  chipText: { fontFamily: font.note, fontSize: type.lead.size, lineHeight: type.lead.line },
  row: { minHeight: touchTarget + 4, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  rowText: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line },
  line: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
  pen: { borderTopWidth: 1, paddingTop: 4 },
  grow: { flex: 1 },
  pressed: { opacity: 0.6 },
});
