import type { ReactNode } from 'react';
import { color, touchTarget } from '@skillrx/tokens';
import { Pressable, StyleSheet, View } from 'react-native';

export interface SectionsRailProps {
  /** The rail's width, from the layout seam (`sectionsRail`). */
  width: number;
  /** The section list's width when it is opened over the column (`sectionsFlyout`). */
  flyout: number;
  open: boolean;
  onToggle: () => void;
  /** The section list, drawn over the column while open. */
  children: ReactNode;
  /** The page colour of the reading theme, and the colours of its lines and of the icon. */
  background: string;
  edge?: string;
  tint?: string;
}

/**
 * The section list collapsed beside an open explanation panel on a tablet (board "Main", round 4 B3-01): a rail with
 * one contents button at its top; the button opens the list over the column, and picking a section or the button again
 * closes it. The column does not move either way, so the doctor's place holds.
 */
export function SectionsRail({ width, flyout, open, onToggle, children, background, edge, tint = color.textSecondary }: SectionsRailProps) {
  const line = edge ? { borderColor: edge } : null;
  return (
    <View style={[styles.rail, line, { width }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={open ? 'Hide contents' : 'Contents'}
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <View style={styles.icon}>
          {[16, 16, 11].map((w, i) => (
            <View key={i} style={[styles.bar, { width: w, backgroundColor: tint }]} />
          ))}
        </View>
      </Pressable>
      {open ? <View style={[styles.flyout, line, { left: width, width: flyout, backgroundColor: background }]}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  rail: { borderRightWidth: 1, alignItems: 'center', paddingTop: 20, zIndex: 2 },
  button: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  icon: { gap: 4, alignItems: 'flex-start' },
  bar: { height: 2, borderRadius: 1 },
  flyout: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRightWidth: 1,
    shadowColor: color.ink,
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 6, height: 0 },
    elevation: 6,
  },
});
