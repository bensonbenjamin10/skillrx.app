import { color, font, type } from '@skillrx/tokens';
import { spaceKey } from '@skillrx/ui';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Show, ShowPick } from './show';

const PICKS: { pick: ShowPick; label: string }[] = [
  { pick: 'all', label: 'All' },
  { pick: 'toRead', label: 'To read' },
  { pick: 'read', label: 'Read' },
];
const FILTERS = [
  { key: 'hy', label: 'High yield' },
  { key: 'short', label: 'Up to 15 min' },
] as const;

/** The row's height, which a jumped-to section starts under. */
export const SHOW_TABS_HEIGHT = 45;

/**
 * Show (boards Main, LibraryPhoneShort): All, To read and Read, one of them underlined, then High yield and Up to 15 min,
 * each on or off and lit when on. One row on the page's rule; with large text it slides rather than wraps.
 */
export function ShowTabs({ show, onShow, gutter = 20 }: { show: Show; onShow: (s: Show) => void; gutter?: number }) {
  return (
    <View style={styles.rule}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: gutter - PAD }}>
        <View accessibilityRole="radiogroup" accessibilityLabel="Show" style={styles.row}>
          {PICKS.map(({ pick, label }) => {
            const on = show.pick === pick;
            const go = () => onShow({ ...show, pick });
            return (
              <Pressable key={pick} accessibilityRole="radio" accessibilityState={{ checked: on }} aria-checked={on} onPress={go} {...spaceKey(go)} style={({ pressed }) => [styles.tab, pressed && styles.pressed]}>
                <View style={[styles.words, on && styles.under]}>
                  <Text style={[styles.text, on && styles.on]}>{label}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.divider} aria-hidden />
        <View style={styles.row}>
          {FILTERS.map(({ key, label }) => {
            const on = show[key];
            const go = () => onShow({ ...show, [key]: !on });
            return (
              <Pressable key={key} accessibilityRole="switch" accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={key === 'short' ? 'Up to 15 minutes' : label} onPress={go} {...spaceKey(go)} style={({ pressed }) => [styles.tab, pressed && styles.pressed]}>
                <View style={[styles.pill, on && styles.lit]}>
                  <Text style={[styles.text, on && styles.litText]}>{label}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

/** A tab's side padding, given back at the row's ends so its words line up with the page. */
const PAD = 8;

const styles = StyleSheet.create({
  rule: { height: SHOW_TABS_HEIGHT, borderBottomWidth: 1, borderBottomColor: color.line },
  row: { flexDirection: 'row' },
  tab: { minWidth: 44, height: 44, paddingHorizontal: PAD, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  words: { height: 44, justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  under: { borderBottomColor: color.ink },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
  on: { fontFamily: font.uiSemibold, color: color.ink },
  divider: { width: 1, height: 18, marginHorizontal: 2, alignSelf: 'center', backgroundColor: color.control },
  // The lit pill grows into the tab's own padding, so its words never move.
  pill: { height: 32, marginHorizontal: -PAD, paddingHorizontal: PAD, justifyContent: 'center', borderRadius: 16 },
  lit: { backgroundColor: color.tealTint },
  litText: { fontFamily: font.uiSemibold, color: color.tealText },
});
