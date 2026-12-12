import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Platform } from 'react-native';

const APP = 'SkillRx';

/**
 * On the web, names the page in the browser's tab, history and a screen reader's page announcement ("Library ·
 * SkillRx") while it is the page in front; a page that names nothing is "SkillRx". Nothing in the apps.
 */
export function usePageTitle(title: string): void {
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'web' || typeof document === 'undefined') return;
      document.title = `${title} · ${APP}`;
      return () => {
        document.title = APP;
      };
    }, [title]),
  );
}
