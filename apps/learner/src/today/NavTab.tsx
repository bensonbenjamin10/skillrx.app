import { color, font, radius, type } from '@skillrx/tokens';
import { ISLAND } from '@skillrx/ui';
import type { AppNav as NavKind } from '@skillrx/ui';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, type PressableProps } from 'react-native';
import { NavIcon } from './NavIcon';

const web = Platform.OS === 'web';

interface Props extends Omit<PressableProps, 'style' | 'children'> {
  /** The navigation's shape: a tab of the bar, or of the island. */
  kind: NavKind;
  icon: 'today' | 'path' | 'library' | 'me' | 'search';
  label: string;
  /** The tab the doctor is on (or Me, while its menu is open). */
  active: boolean;
}

/** Whether the focus came from the keyboard (the web): a mouse click focuses too, and needs no ring. */
const fromKeyboard = (e: { target?: unknown }): boolean => {
  const el = e.target as { matches?: (selector: string) => boolean } | null;
  return web && !!el?.matches?.(':focus-visible');
};

/**
 * One tab of the app's navigation (boards "Today", TodayIsland*, WebIslandStates): its glyph over its label. On the
 * island the current tab sits on a teal tint; under a mouse a tab shows a grey pill, darker while pressed (the web;
 * in the apps, and on the web's bar, a pressed tab dims); from the keyboard it shows a 2-point teal ring, the current
 * tab too. Where the system forces its own colours the tint is
 * dropped, so the current tab also carries an outline that only shows there. What the tab is and does (a link, a tab,
 * Me's button) comes from the caller.
 */
export function NavTab({ kind, icon, label, active, ...rest }: Props) {
  const island = kind === 'island';
  const [hovered, setHovered] = useState(false);
  const [ring, setRing] = useState(false);
  const tint = active ? (island ? color.tealText : color.teal) : color.muted;
  // The darker pill is the web's pressed state; the apps, and the web's bar, dim the tab as they always have.
  const fill = (pressed: boolean): string => (!island ? color.surface : active ? color.tealTint : pressed && web ? color.line : hovered ? color.skeleton : color.surface);
  return (
    <Pressable
      {...rest}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onFocus={(e) => setRing(fromKeyboard(e))}
      onBlur={() => setRing(false)}
      style={({ pressed }) => [island ? styles.islandTab : styles.tab, { backgroundColor: fill(pressed) }, island && active && web ? styles.current : null, ring ? styles.ring : null, pressed && !(web && island) ? styles.pressed : null]}
    >
      {({ pressed }) => (
        <>
          <NavIcon kind={icon} tint={tint} bg={fill(pressed)} bold={active} />
          <Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={[styles.label, { color: tint }, active && styles.activeLabel]}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tab: { width: 68, minHeight: 48, alignItems: 'center', gap: 2 },
  islandTab: { flexShrink: 1, minWidth: ISLAND.tabMinWidth, minHeight: ISLAND.tabMinHeight, paddingHorizontal: ISLAND.tabPadX, paddingVertical: 4, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', gap: 2 },
  // Seen only where the system forces its colours (a transparent outline is drawn there in the system's own).
  current: { outlineStyle: 'solid', outlineWidth: 2, outlineColor: 'transparent', outlineOffset: -2 },
  ring: { outlineStyle: 'solid', outlineWidth: 2, outlineColor: color.teal, outlineOffset: 0 },
  pressed: { opacity: 0.7 },
  label: { fontFamily: font.ui, fontSize: type.small.size },
  activeLabel: { fontFamily: font.uiSemibold },
});
