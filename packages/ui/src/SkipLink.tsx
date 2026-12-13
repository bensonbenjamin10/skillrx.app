import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

/**
 * "Skip to content" (the web; boards *WebIsland*, note on keyboard order): the page's first stop for a keyboard, seen
 * only while it has the focus. It moves the focus past the navigation to the page itself. A button, not a link: it
 * moves the focus and goes nowhere (and react-native-web gives Enter to a link only when it is a real anchor).
 */
export function SkipLink({ onPress }: { onPress: () => void }) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable accessibilityRole="button" onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onPress={onPress} style={[styles.link, focused ? null : styles.hidden]}>
      <Text style={styles.text}>Skip to content</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { position: 'absolute', top: space.sm, left: space.sm, zIndex: 10, minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: space.lg, borderRadius: radius.md, backgroundColor: color.ink },
  // Out of sight and out of a pointer's way, but still a stop for the keyboard.
  hidden: { opacity: 0, pointerEvents: 'none' },
  text: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.onAccent },
});
