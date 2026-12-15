import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PEN_ON } from '../flag';

/**
 * The root Gesture Handler needs to hear touches (R1-167), at the app's root. Only with the pen on: with it off the
 * app's touches go exactly as before. The pen's input adapter (`PenArea.native.tsx`) is the only other file that imports it.
 */
export function GestureRoot({ children }: { children: ReactNode }) {
  return PEN_ON ? <GestureHandlerRootView style={styles.root}>{children}</GestureHandlerRootView> : <>{children}</>;
}

const styles = StyleSheet.create({ root: { flex: 1 } });
