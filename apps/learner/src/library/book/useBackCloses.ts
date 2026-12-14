import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import { BackHandler, Platform } from 'react-native';

/**
 * Android's Back closes what is open on the page first (rule 8: Find, then the part, then Home). Call it after the
 * screen's own Back handling (`useTabBack`): the handler added last runs first.
 */
export function useBackCloses(open: boolean, close: () => void): void {
  const closeRef = useRef(close);
  closeRef.current = close;
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android' || !open) return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        closeRef.current();
        return true;
      });
      return () => sub.remove();
    }, [open]),
  );
}
