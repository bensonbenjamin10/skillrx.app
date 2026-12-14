import { Platform } from 'react-native';

/**
 * Space on the web for a control that is not a button (a radio, a switch): the browser gives Space to buttons only,
 * and the press handler knows Enter alone for any other role, so without this Space scrolls the page instead. Spread
 * the result on the Pressable (typed loosely: the web's key event is not in the apps' Pressable props). A held key acts
 * once; with no `onPress` (a control that is off) it does nothing, and so it does on the apps.
 */
export function spaceKey(onPress: (() => void) | null | undefined): object {
  if (Platform.OS !== 'web' || !onPress) return {};
  return {
    onKeyDown: (e: { key: string; repeat?: boolean; preventDefault: () => void }) => {
      if (e.key !== ' ') return;
      e.preventDefault();
      if (!e.repeat) onPress();
    },
  };
}
