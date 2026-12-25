import { openNotes } from '@skillrx/tokens';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import { OpenSplash } from '../../src/open/OpenSplash';
import { useInFront } from '../../src/open/useInFront';
import { NotesScene } from '../../src/open/scene/NotesScene';

/** Nothing here scrolls the window: a hidden overflow still can (a focus below the fold), a clipped one cannot. */
const CLIP = { overflow: Platform.OS === 'web' ? 'clip' : 'hidden' } as ViewStyle;
/** The stack paints its theme's colour behind its pages: none here. */
const SEE_THROUGH = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: 'transparent' } };

/**
 * The opening, sign-in and the code stand over one moving scene (ADR-0042): it is drawn here, once, under a stack whose
 * pages are see-through, so a step changes in front of it and never restarts it. The splash is over them until the
 * first question is there.
 */
export default function OpenLayout() {
  // Under a page pushed over it (Delete my account) the notes wait.
  const front = useInFront();
  // The page's own colour under the app (public/index.html) is the scene's while the scene is here, then the frame's.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document.documentElement.classList.add('opening');
    return () => document.documentElement.classList.remove('opening');
  }, []);
  return (
    <View style={[styles.fill, CLIP]}>
      <StatusBar style="light" />
      <NotesScene running={front} />
      <ThemeProvider value={SEE_THROUGH}>
        <Stack screenOptions={{ headerShown: false, animation: 'none', contentStyle: styles.clear }} />
      </ThemeProvider>
      <OpenSplash />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: openNotes.night[1] },
  clear: { backgroundColor: 'transparent' },
});
