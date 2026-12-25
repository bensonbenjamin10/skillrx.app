import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { SourceSerif4_400Regular, SourceSerif4_600SemiBold } from '@expo-google-fonts/source-serif-4';
import { SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { useFonts } from 'expo-font';
import { color, openNotes } from '@skillrx/tokens';
import { useAppLayout } from '@skillrx/ui';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { opensOnScene } from '../src/open/opensOnScene';
import { useAppOpened } from '../src/push/useAppOpened';
import { usePushOpen } from '../src/push/usePushOpen';
import { usePushRegistration } from '../src/push/usePushRegistration';
import { SessionProvider } from '../src/session/SessionProvider';
import { GestureRoot } from '../src/reader/ink/pen/GestureRoot';

// Exactly the families named in @skillrx/tokens `font`.
const FONTS = {
  Inter_400Regular, Inter_500Medium, Inter_600SemiBold,
  SourceSerif4_400Regular, SourceSerif4_600SemiBold,
  SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold,
};

/**
 * Registers this install's push token on every signed-in start, when notifications are already allowed; a tapped
 * reminder opens Today; and the server hears the app was opened (R1-211).
 */
function PushOnStart() {
  usePushRegistration();
  usePushOpen();
  useAppOpened();
  return null;
}

export default function RootLayout() {
  // On a phone Search is a tab (ADR-0036); elsewhere it is a page opened from the island, and slides as one.
  const searchTab = useAppLayout().nav === 'bar';
  const [loaded, error] = useFonts(FONTS);
  // Render with system fonts if a font file fails, rather than a blank app. Until the fonts arrive, one calm
  // colour: the opening's paper where the splash comes next (as the native splash and public/index.html), else the frame.
  if (!loaded && !error) return <View style={{ flex: 1, backgroundColor: opensOnScene() ? openNotes.night[1] : color.frame }} />;
  return (
    <GestureRoot>
    <SafeAreaProvider>
      <SessionProvider>
        <PushOnStart />
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          {/* The opening and sign-in, over one moving scene: it neither slides in nor is slid over (ADR-0042). */}
          <Stack.Screen name="(open)" options={{ animation: 'none' }} />
          {/* The tabs: one takes another's place with no slide (AppNav): replaced in the apps, a history entry on the web. */}
          <Stack.Screen name="today" options={{ animation: 'none' }} />
          <Stack.Screen name="path" options={{ animation: 'none' }} />
          <Stack.Screen name="search" options={{ animation: searchTab ? 'none' : 'default' }} />
          <Stack.Screen name="me" options={{ animation: 'none' }} />
          <Stack.Screen name="library" options={{ animation: 'none' }} />
          {/* A note opened from Today's page has already grown to the window's size (ADR-0045): it does not slide in too. */}
          <Stack.Screen name="topic/[slug]" options={({ route }) => ({ animation: (route.params as { grown?: string } | undefined)?.grown ? 'fade' : 'default' })} />
        </Stack>
      </SessionProvider>
    </SafeAreaProvider>
    </GestureRoot>
  );
}
