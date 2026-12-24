import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { BackHandler, Platform } from 'react-native';

/**
 * Android's Back on a tab other than Today goes to Today, as it would with a tab bar, not out of the app: a tab
 * replaces the page it leaves, so there is nothing behind it to go back to. Not `tab`: the page was opened from another, and Back returns there.
 */
export function useTabBack(tab = true): void {
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android' || !tab) return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        router.replace('/today');
        return true;
      });
      return () => sub.remove();
    }, [tab]),
  );
}
