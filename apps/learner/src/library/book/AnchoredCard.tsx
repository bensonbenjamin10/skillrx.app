import { color, radius, space } from '@skillrx/tokens';
import { useAppLayout } from '@skillrx/ui';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { AccessibilityInfo, BackHandler, findNodeHandle, Platform, Pressable, StyleSheet, View } from 'react-native';

const web = Platform.OS === 'web';
const FOCUSABLE = 'button, a[href], [role="button"], [role="link"], [tabindex]:not([tabindex="-1"])';
/** The room kept under the card at the window's foot, and between it and its button. */
const FOOT = 24;
const GAP = 8;

type Frame = { x: number; y: number; w: number; h: number };

function moveFocus(node: unknown): void {
  if (!node) return;
  if (web) return void (node as HTMLElement).focus?.();
  const tag = findNodeHandle(node as ComponentRef<typeof View>);
  if (tag) AccessibilityInfo.setAccessibilityFocus(tag);
}

/**
 * Sections on two columns (board LibSectionsTablet; "what each size does": it opens under its button, over the list,
 * and the pane stays as it was): a card hung under the button that opened it, as wide as the list's column at most and
 * never past the window's foot. A tap outside, Escape (web) or Back (Android) closes it; focus goes into it and Tab
 * stays inside; closing gives focus back to the button.
 */
export function AnchoredCard({ open, onClose, label, anchor, heading, width, children }: { open: boolean; onClose: () => void; label: string; anchor?: RefObject<ComponentRef<typeof View> | null>; heading?: RefObject<unknown>; width: number; children: ReactNode }) {
  const l = useAppLayout();
  const card = useRef<ComponentRef<typeof View>>(null);
  const [frame, setFrame] = useState<Frame | null>(null);
  const close = useRef(onClose);
  close.current = onClose;
  const wasOpen = useRef(false);

  useEffect(() => {
    if (!open) {
      if (wasOpen.current) moveFocus(anchor?.current);
      wasOpen.current = false;
      setFrame(null);
      return;
    }
    wasOpen.current = true;
    anchor?.current?.measureInWindow((x, y, w, h) => setFrame({ x, y, w, h }));
  }, [open, anchor]);

  useEffect(() => {
    if (!open || !frame) return;
    if (!web) {
      moveFocus(heading?.current ?? card.current);
      const back = BackHandler.addEventListener('hardwareBackPress', () => {
        close.current();
        return true;
      });
      return () => back.remove();
    }
    const el = card.current as unknown as HTMLElement | null;
    moveFocus(el?.querySelector<HTMLElement>(FOCUSABLE));
    if (typeof document === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        return close.current();
      }
      if (e.key !== 'Tab') return;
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
  }, [open, frame, heading]);

  if (!open || !frame) return null;
  const top = frame.y + frame.h + GAP;
  // Its right edge under the button's, never past the window's left gutter.
  const left = Math.max(l.gutter, frame.x + frame.w - width);
  return (
    <View accessibilityViewIsModal style={StyleSheet.absoluteFill}>
      <Pressable onPress={onClose} accessible={false} focusable={false} importantForAccessibility="no" style={StyleSheet.absoluteFill} />
      {/* The room from under the button to the window's foot: the card is as tall as its sections, never taller. */}
      <View pointerEvents="box-none" style={[styles.room, { top, left, width }]}>
        <View ref={card} {...(web ? { role: 'dialog' as const, 'aria-modal': true, 'aria-label': label } : { accessibilityLabel: label })} style={styles.card}>
          {children}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  room: { position: 'absolute', bottom: FOOT },
  card: {
    maxHeight: '100%',
    flexShrink: 1,
    overflow: 'hidden',
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.xxl,
    paddingBottom: space.xs,
    shadowColor: color.ink,
    shadowOpacity: 0.16,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
});
