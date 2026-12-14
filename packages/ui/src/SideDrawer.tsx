import { color, font, touchTarget, type } from '@skillrx/tokens';
import { useEffect, useRef, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { AccessibilityInfo, BackHandler, findNodeHandle, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface SideDrawerProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** The drawer's name for a screen reader ("Contents", "My marks"). */
  label: string;
  /** Drawn as the drawer's head, with its ✕. Left out, the content draws its own head and its own ✕. */
  title?: string;
  /** What the head's ✕ says ("Close contents"). */
  closeLabel?: string;
  /** The drawer's width, never more than the window less a strip of the note. */
  width: number;
  /** The page colour of the reading theme, the colours of its scrim, lines and the ✕. */
  background: string;
  scrim: string;
  edge?: string;
  ink?: string;
  /** The button that opened it: focus returns there on close. */
  anchor?: RefObject<ComponentRef<typeof View> | null>;
  /** The edge it opens from. Right by default (a tablet held upright); left for the note's contents while a panel has the right. */
  side?: 'left' | 'right';
  /** With no `title`: the content's own heading, where a screen reader is taken as the drawer opens (phone and tablet). */
  heading?: RefObject<unknown>;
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
 * A drawer over the note, from the right unless told (boards ReaderPortraitContents and PenMarksPortrait, ADR-0013), over a scrim,
 * inside the safe area: the note's contents, or My marks, on a tablet held upright. The ✕, a tap on the scrim, Escape
 * (web) or Back (Android) closes it. Opening moves focus into it (its first control on the web, its title or itself
 * for a screen reader) and Tab stays inside; closing returns focus to `anchor`, the button that opened it. The note
 * under it does not move.
 */
export function SideDrawer({ open, onClose, children, label, title, closeLabel = 'Close', width, background, scrim, edge = color.border, ink = color.ink, anchor, heading, side = 'right' }: SideDrawerProps) {
  const panel = useRef<ComponentRef<typeof View>>(null);
  const head = useRef<ComponentRef<typeof Text>>(null);
  const insets = useSafeAreaInsets();
  const close = useRef(onClose);
  close.current = onClose;
  const wasOpen = useRef(false);
  /** The web, with no `anchor`: what had the keyboard when the drawer opened has it back, if it is still on the page. */
  const opener = useRef<unknown>(null);
  useEffect(() => {
    if (!open) {
      const back = anchor?.current ?? ((opener.current as { isConnected?: boolean } | null)?.isConnected ? opener.current : null);
      if (wasOpen.current) moveFocus(back);
      wasOpen.current = false;
      opener.current = null;
      return;
    }
    wasOpen.current = true;
    if (web && typeof document !== 'undefined') opener.current = document.activeElement;
    if (!web) {
      moveFocus(head.current ?? heading?.current ?? panel.current);
      const back = BackHandler.addEventListener('hardwareBackPress', () => {
        close.current();
        return true;
      });
      return () => back.remove();
    }
    const el = panel.current as unknown as HTMLElement | null;
    moveFocus(el?.querySelector<HTMLElement>(FOCUSABLE));
    if (typeof document === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        return close.current();
      }
      if (e.key !== 'Tab') return;
      // Tab stays in the drawer: from its last stop to its first, and back.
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
        {...(web ? { role: 'dialog' as const, 'aria-modal': true, 'aria-label': label } : { accessibilityLabel: title ? undefined : label })}
        style={[styles.panel, side === 'left' ? styles.fromLeft : styles.fromRight, { width, backgroundColor: background, borderColor: edge, paddingTop: insets.top + (title ? PAD_TOP : 0), paddingBottom: insets.bottom }, side === 'left' ? { paddingLeft: insets.left } : { paddingRight: insets.right }]}
      >
        {title ? (
          <View style={styles.head}>
            <Text ref={head} accessibilityRole="header" style={[styles.title, { color: ink }]}>
              {title}
            </Text>
            <Pressable accessibilityRole="button" accessibilityLabel={closeLabel} onPress={onClose} style={({ pressed }) => [styles.x, pressed && styles.pressed]}>
              <Text style={[styles.xText, { color: ink }]}>✕</Text>
            </Pressable>
          </View>
        ) : null}
        {children}
      </View>
    </View>
  );
}

const PAD_TOP = 12;

const shadow = (x: number) => ({ shadowColor: color.ink, shadowOpacity: 0.16, shadowRadius: 20, shadowOffset: { width: x, height: 0 } });

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    maxWidth: '85%',
    elevation: 8,
  },
  // The whole shadow in one style: on the web, shadow props split between two styles lose their offset and blur.
  fromRight: { right: 0, borderLeftWidth: 1, ...shadow(-6) },
  fromLeft: { left: 0, borderRightWidth: 1, ...shadow(6) },
  head: { flexDirection: 'row', alignItems: 'center', paddingLeft: 20, paddingRight: 8, paddingBottom: 8 },
  title: { flex: 1, fontFamily: font.headingBold, fontSize: type.lead.size, lineHeight: type.lead.line },
  x: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  xText: { fontFamily: font.ui, fontSize: type.lead.size },
  pressed: { opacity: 0.6 },
});
