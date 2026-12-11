import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { announceProps } from './states';

const web = Platform.OS === 'web';
/** How long a toast stays, and longer when it offers an action (time to reach it). */
export const TOAST_MS = { plain: 4000, withAction: 6000 } as const;

export interface ToastProps {
  /** What happened, in one line ("3 rated. The rest wait on Today."); null when nothing is showing. */
  text: string | null;
  /** One quiet way to answer it ("Undo"). */
  action?: { label: string; onPress: () => void };
  /** Called when it times out or its action is used; the screen stops showing it. */
  onDone: () => void;
}

/**
 * A short line over the bottom of the screen that says what just happened, then goes by itself: never in the way of
 * the content under it (it covers nothing it is not above), announced politely, and with at most one action. Screens
 * keep it in their `overlay` (`Screen`, `AppScreen`) at all times, with `text` null when nothing shows: its polite live
 * region is then already on the page, empty, so a screen reader hears the line the moment it is written into it. The
 * timer stops while the pointer is over it or focus is in it (WCAG 2.2.1), and runs again from the start after.
 */
export function Toast({ text, action, onDone }: ToastProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const held = hovered || focused;
  useEffect(() => {
    if (text && !web) AccessibilityInfo.announceForAccessibility(text);
  }, [text]);
  useEffect(() => {
    if (!text || held) return;
    const id = setTimeout(onDone, action ? TOAST_MS.withAction : TOAST_MS.plain);
    return () => clearTimeout(id);
  }, [text, action, onDone, held]);
  useEffect(() => {
    if (!text) {
      setHovered(false);
      setFocused(false);
    }
  }, [text]);
  // Web only: the pointer over the toast, or focus on its action, holds it (a View forwards these on the web).
  const hold = web
    ? ({ onPointerEnter: () => setHovered(true), onPointerLeave: () => setHovered(false), onFocus: () => setFocused(true), onBlur: () => setFocused(false) } as object)
    : null;
  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      <View pointerEvents={text ? 'auto' : 'none'} {...hold} style={text ? styles.toast : styles.idle}>
        {/* Always on the page (empty while nothing shows), so the line written into it is announced. */}
        <View {...announceProps('status', web)} style={text ? styles.line : null}>
          {text ? <Text style={styles.text}>{text}</Text> : null}
        </View>
        {text && action ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              action.onPress();
              onDone();
            }}
            style={styles.action}
          >
            <Text style={styles.actionText}>{action.label}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: space.lg, alignItems: 'center', paddingHorizontal: space.lg },
  toast: {
    maxWidth: 480,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: color.ink,
    borderRadius: radius.lg,
    paddingVertical: space.sm,
    paddingLeft: space.lg,
    paddingRight: space.sm,
    minHeight: touchTarget + space.sm,
  },
  /** Nothing showing: the live region stays, takes no room and draws nothing. */
  idle: { width: 1, height: 1, overflow: 'hidden', opacity: 0 },
  line: { flex: 1 },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.onAccent },
  action: { minHeight: touchTarget, minWidth: touchTarget, paddingHorizontal: space.sm, alignItems: 'center', justifyContent: 'center' },
  actionText: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.asideActive },
});
