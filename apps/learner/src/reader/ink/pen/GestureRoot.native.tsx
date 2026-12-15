import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';

type Root = typeof import('react-native-gesture-handler').GestureHandlerRootView;

/**
 * The root Gesture Handler needs to hear touches (R1-167), at the app's root. Only with the pen on, and loaded only then
 * (review M7): the flag is read in this file, as the build inlines it, so with it off the bundler drops the `require`,
 * and the app's touches go exactly as before with no Gesture Handler code run at start. The pen's surface
 * (`PenSurface.native.tsx`) is the only other code that loads it.
 */
const GestureHandlerRootView: Root | null = process.env.EXPO_PUBLIC_PEN === '1' ? (require('react-native-gesture-handler') as { GestureHandlerRootView: Root }).GestureHandlerRootView : null;

export function GestureRoot({ children }: { children: ReactNode }) {
  return GestureHandlerRootView ? <GestureHandlerRootView style={styles.root}>{children}</GestureHandlerRootView> : <>{children}</>;
}

const styles = StyleSheet.create({ root: { flex: 1 } });
