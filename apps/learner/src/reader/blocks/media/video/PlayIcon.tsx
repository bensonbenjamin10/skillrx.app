import { View } from 'react-native';

/**
 * "Play" drawn as a shape (the app has no icon font): the boards' triangle, 13 by 15 in a 24-point box, nudged right as
 * drawn there so it looks centred. Decorative.
 */
export function PlayIcon({ size, tint }: { size: number; tint: string }) {
  const w = (size * 13) / 24;
  const h = (size * 15) / 24;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: 0, height: 0, marginLeft: (size * 2) / 24, borderLeftWidth: w, borderTopWidth: h / 2, borderBottomWidth: h / 2, borderLeftColor: tint, borderTopColor: 'transparent', borderBottomColor: 'transparent' }}
    />
  );
}
