import { useEffect } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

/** Says new words to a screen reader on iOS, where a live region is silent (Android and the web read it themselves). Null: nothing to say. */
export function useSpoken(words: string | null): void {
  useEffect(() => {
    if (Platform.OS === 'ios' && words) AccessibilityInfo.announceForAccessibility(words);
  }, [words]);
}
