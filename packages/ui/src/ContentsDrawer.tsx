import { color, font, touchTarget, type } from '@skillrx/tokens';
import { createContext, useContext, useEffect, useRef, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { AccessibilityInfo, BackHandler, findNodeHandle, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * The note's contents as a drawer, given by `ReaderScreen` where the section list is not beside the column: how to open
 * it, whether it is open, and a ref for the button that opens it (focus returns there when it closes).
 */
export interface ReaderContentsValue {
  open: () => void;
  expanded: boolean;
  anchor: RefObject<ComponentRef<typeof View> | null>;
}
export const ReaderContents = createContext<ReaderContentsValue | null>(null);
/** For the top bar's Contents button; null where the section list is already on screen (or on a phone). */
export const useReaderContents = (): ReaderContentsValue | null => useContext(ReaderContents);

/** The drawer's width: the board's 360, never more than the window less a strip of the note. */
export const CONTENTS_DRAWER_WIDTH = 360;

export interface ContentsDrawerProps {
  open: boolean;
  onClose: () => void;
  /** The section list (it closes the drawer when a section is picked). */
  children: ReactNode;
  /** The page colour of the reading theme, the colours of its scrim, lines and the ✕. */
  background: string;
  scrim: string;
  edge?: string;
  ink?: string;
  /** The button that opened it: focus returns there on close. */
  anchor?: RefObject<ComponentRef<typeof View> | null>;
}

const web = Platform.OS === 'web';
const FOCUSABLE = 'button, a[href], [role="button"], [role="link"], [tabindex]:not([tabindex="-1"])';

/** Moves focus to a node: keyboard focus on the web, the screen reader's focus on a phone or tablet. */
function moveFocus(node: unknown): void {
  if (!node) return;
  if (web) return void (node as HTMLElement).focus?.();
  const tag = findNodeHandle(node as ComponentRef<typeof View>);
  if (tag) AccessibilityInfo.setAccessibilityFocus(tag);
}

/**
 * The note's contents over the note (board ReaderPortraitContents, ADR-0013): a drawer from the right, on the side of
 * its button, over a scrim, inside the safe area. Picking a section, the ✕, a tap on the scrim, Escape (web) or Back
 * (Android) closes it. Opening moves focus into it (its ✕ on the web, its title for a screen reader) and Tab stays
 * inside; closing returns focus to `anchor`, the button that opened it. The note under it does not move.
 */
export function ContentsDrawer({ open, onClose, children, background, scrim, edge = color.border, ink = color.ink, anchor }: ContentsDrawerProps) {
  const panel = useRef<ComponentRef<typeof View>>(null);
  const title = useRef<ComponentRef<typeof Text>>(null);
  const x = useRef<ComponentRef<typeof View>>(null);
  const insets = useSafeAreaInsets();
  const close = useRef(onClose);
  close.current = onClose;
  const wasOpen = useRef(false);
  useEffect(() => {
    if (!open) {
      if (wasOpen.current) moveFocus(anchor?.current);
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    if (!web) {
      moveFocus(title.current);
      const back = BackHandler.addEventListener('hardwareBackPress', () => {
        close.current();
        return true;
      });
      return () => back.remove();
    }
    moveFocus(x.current);
    if (typeof document === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        return close.current();
      }
      if (e.key !== 'Tab') return;
      // Tab stays in the drawer: from its last stop to its first, and back.
      const el = panel.current as unknown as HTMLElement | null;
      const stops = el ? Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)) : [];
      if (!stops.length) return;
      const first = stops[0]!;
      const last = stops[stops.length - 1]!;
      const at = document.activeElement as HTMLElement | null;
      const inside = !!at && !!el && el.contains(at);
      if (e.shiftKey ? !inside || at === first : !inside || at === last) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, anchor]);
  if (!open) return null;
  return (
    <View accessibilityViewIsModal style={StyleSheet.absoluteFill}>
      <Pressable onPress={onClose} accessible={false} focusable={false} importantForAccessibility="no" style={[StyleSheet.absoluteFill, { backgroundColor: scrim }]} />
      <View
        ref={panel}
        {...(web ? { role: 'dialog' as const, 'aria-modal': true, 'aria-label': 'Contents' } : null)}
        style={[styles.panel, { backgroundColor: background, borderLeftColor: edge, paddingTop: insets.top + PAD_TOP, paddingBottom: insets.bottom, paddingRight: insets.right }]}
      >
        <View style={styles.head}>
          <Text ref={title} accessibilityRole="header" style={[styles.title, { color: ink }]}>
            Contents
          </Text>
          <Pressable ref={x} accessibilityRole="button" accessibilityLabel="Close contents" onPress={onClose} style={({ pressed }) => [styles.x, pressed && styles.pressed]}>
            <Text style={[styles.xText, { color: ink }]}>✕</Text>
          </Pressable>
        </View>
        {children}
      </View>
    </View>
  );
}

const PAD_TOP = 12;

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: CONTENTS_DRAWER_WIDTH,
    maxWidth: '85%',
    borderLeftWidth: 1,
    shadowColor: color.ink,
    shadowOpacity: 0.16,
    shadowRadius: 20,
    shadowOffset: { width: -6, height: 0 },
    elevation: 8,
  },
  head: { flexDirection: 'row', alignItems: 'center', paddingLeft: 20, paddingRight: 8, paddingBottom: 8 },
  title: { flex: 1, fontFamily: font.headingBold, fontSize: type.lead.size, lineHeight: type.lead.line },
  x: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  xText: { fontFamily: font.ui, fontSize: type.lead.size },
  pressed: { opacity: 0.6 },
});
