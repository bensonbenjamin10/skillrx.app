import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { BackHandler, Platform } from 'react-native';

/**
 * Android's Back on a tab other than Today goes to Today, as it would with a tab bar, not out of the app: a tab
 * replaces the page it leaves, so there is nothing behind it to go back to.
 */
export function useTabBack(): void {
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        router.replace('/today');
        return true;
      });
      return () => sub.remove();
    }, []),
  );
}
