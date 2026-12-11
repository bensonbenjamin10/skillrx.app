import { color, font, radius, space, touchTarget } from '@skillrx/tokens';
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { announceProps } from './states';

const web = Platform.OS === 'web';
/** How long a toast stays, and longer when it offers an action (time to reach it). */
export const TOAST_MS = { plain: 4000, withAction: 6000 } as const;

export interface ToastProps {
  /** What happened, in one line ("3 rated. The rest wait on Today."). */
  text: string;
  /** One quiet way to answer it ("Undo"). */
  action?: { label: string; onPress: () => void };
  /** Called when it times out or its action is used; the screen stops showing it. */
  onDone: () => void;
}

/**
 * A short line over the bottom of the screen that says what just happened, then goes by itself: never in the way of
 * the content under it (it covers nothing it is not above), announced politely, and with at most one action. Screens
 * put it in their `overlay` (`Screen`, `AppScreen`), so it sits above the scrolling area and below nothing.
 */
export function Toast({ text, action, onDone }: ToastProps) {
  useEffect(() => {
    if (!web) AccessibilityInfo.announceForAccessibility(text);
    const id = setTimeout(onDone, action ? TOAST_MS.withAction : TOAST_MS.plain);
    return () => clearTimeout(id);
  }, [text, action, onDone]);
  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      <View {...announceProps('status', web)} style={styles.toast}>
        <Text style={styles.text}>{text}</Text>
        {action ? (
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
  text: { flex: 1, fontFamily: font.ui, fontSize: 14, lineHeight: 20, color: color.onAccent },
  action: { minHeight: touchTarget, minWidth: touchTarget, paddingHorizontal: space.sm, alignItems: 'center', justifyContent: 'center' },
  actionText: { fontFamily: font.uiSemibold, fontSize: 14, color: color.asideActive },
});
