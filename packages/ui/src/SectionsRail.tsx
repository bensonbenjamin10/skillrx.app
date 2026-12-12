import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { color, touchTarget } from '@skillrx/tokens';
import { AccessibilityInfo, findNodeHandle, Platform, Pressable, StyleSheet, View } from 'react-native';

export interface SectionsRailProps {
  /** The rail's width, from the layout seam (`sectionsRail`). */
  width: number;
  /** The section list's width when it is opened over the column (`sectionsFlyout`). */
  flyout: number;
  open: boolean;
  onToggle: () => void;
  /** Closes the open list: Escape on the web, or a tap anywhere beside it. */
  onClose: () => void;
  /** The section list, drawn over the column while open. */
  children: ReactNode;
  /** The page colour of the reading theme, and the colours of its lines and of the icon. */
  background: string;
  edge?: string;
  tint?: string;
}

const web = Platform.OS === 'web';
/** What can take focus in the list on the web: its first one is where focus goes when the list opens. */
const FOCUSABLE = 'button, a[href], [role="button"], [role="link"], [tabindex]:not([tabindex="-1"])';

/**
 * Moves focus to a node: on the web keyboard focus (to its first focusable element when `first`); on a phone or tablet
 * the screen reader's focus.
 */
function moveFocus(node: unknown, first = false): void {
  if (!node) return;
  if (web) {
    const el = node as HTMLElement;
    (first ? el.querySelector<HTMLElement>(FOCUSABLE) : el)?.focus?.();
    return;
  }
  const tag = findNodeHandle(node as ComponentRef<typeof View>);
  if (tag) AccessibilityInfo.setAccessibilityFocus(tag);
}

/**
 * The section list collapsed beside an open explanation panel on a tablet (board "Main", round 4 B3-01): a rail with
 * one contents button at its top; the button opens the list over the column, and picking a section, the button again,
 * Escape (web) or a tap anywhere beside the list closes it. Opening moves focus into the list (its first section);
 * closing returns it to the button. The column does not move either way, so the doctor's place holds.
 *
 * It draws two siblings in the reader's row: the rail itself, and while open a layer over the rest of the row (the
 * list and a transparent press-catcher), so both sit inside the row's bounds and take touches on every platform.
 */
export function SectionsRail({ width, flyout, open, onToggle, onClose, children, background, edge, tint = color.textSecondary }: SectionsRailProps) {
  const line = edge ? { borderColor: edge } : null;
  const button = useRef<ComponentRef<typeof View>>(null);
  const list = useRef<ComponentRef<typeof View>>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) moveFocus(list.current, true);
    else if (wasOpen.current) moveFocus(button.current);
    wasOpen.current = open;
  }, [open]);

  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open || !web || typeof document === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      close.current();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <View style={[styles.rail, line, { width }]}>
        <Pressable
          ref={button}
          accessibilityRole="button"
          accessibilityLabel="Contents"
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
      </View>
      {open ? (
        <View style={[styles.layer, { left: width }]}>
          {/* A tap beside the list closes it. Not a stop for a screen reader or Tab: the button and Escape say it. */}
          <Pressable onPress={onClose} accessible={false} focusable={false} importantForAccessibility="no" style={StyleSheet.absoluteFill} />
          <View ref={list} accessibilityViewIsModal style={[styles.flyout, line, { width: flyout, backgroundColor: background }]}>
            {children}
          </View>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  rail: { borderRightWidth: 1, alignItems: 'center', paddingTop: 20, zIndex: 2 },
  button: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  icon: { gap: 4, alignItems: 'flex-start' },
  bar: { height: 2, borderRadius: 1 },
  layer: { position: 'absolute', top: 0, bottom: 0, right: 0, zIndex: 3 },
  flyout: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderRightWidth: 1,
    shadowColor: color.ink,
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 6, height: 0 },
    elevation: 6,
  },
});
