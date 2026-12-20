import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

interface Props {
  on: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/**
 * A part of the page that waits behind a choice (Today behind "Welcome back", board OP17): dimmed, and out of reach to
 * a pointer, the keyboard and a screen reader until the choice is made. On the web `inert` takes it out of the tab
 * order (aria-hidden alone would leave its buttons focusable).
 */
export function Waiting({ on, style, children }: Props) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const el = ref.current as unknown as HTMLElement | null;
    if (!el) return;
    if (on) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  }, [on]);
  return (
    <View
      ref={ref}
      style={[style, on && styles.dim]}
      pointerEvents={on ? 'none' : 'auto'}
      importantForAccessibility={on ? 'no-hide-descendants' : 'auto'}
      accessibilityElementsHidden={on}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ dim: { opacity: 0.4 } });
