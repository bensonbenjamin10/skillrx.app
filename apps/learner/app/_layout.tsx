import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { SourceSerif4_400Regular, SourceSerif4_600SemiBold } from '@expo-google-fonts/source-serif-4';
import { SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { usePushRegistration } from '../src/push/usePushRegistration';
import { SessionProvider } from '../src/session/SessionProvider';

// Exactly the families named in @skillrx/tokens `font`.
const FONTS = {
  Inter_400Regular, Inter_500Medium, Inter_600SemiBold,
  SourceSerif4_400Regular, SourceSerif4_600SemiBold,
  SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold,
};

/** Registers this install's push token on every signed-in start, when notifications are already allowed. */
function PushOnStart() {
  usePushRegistration();
  return null;
}

export default function RootLayout() {
  const [loaded, error] = useFonts(FONTS);
  // Render with system fonts if a font file fails, rather than a blank app.
  if (!loaded && !error) return null;
  return (
    <SafeAreaProvider>
      <SessionProvider>
        <PushOnStart />
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }} />
      </SessionProvider>
    </SafeAreaProvider>
  );
}
