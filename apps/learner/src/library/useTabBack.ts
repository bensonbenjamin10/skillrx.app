import { router, useCanGoBack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { BackHandler, Platform } from 'react-native';

/**
 * Android's Back on a tab other than Today goes to Today, as it would with a tab bar, not out of the app: a tab
 * replaces the page it leaves, so there is nothing behind it to go back to. Not `tab`: the page was opened from another, and Back returns there.
 */
export function useTabBack(tab = true): void {
  // Opened over another page (Saved, from Me): Back returns there. The hook, held from the first draw: `router.canGoBack()`
  // still answers for the page before while this one is first drawn.
  const can = useCanGoBack();
  const [over] = useState(can);
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android' || !tab || over) return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        router.replace('/today');
        return true;
      });
      return () => sub.remove();
    }, [tab, over]),
  );
}
