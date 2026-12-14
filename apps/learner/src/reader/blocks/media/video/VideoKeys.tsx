import { font, radius, type } from '@skillrx/tokens';
import { useLayout } from '@skillrx/ui';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../../theme';
import { showsKeys } from './videoFoot';
import { CLIP_KEYS } from './videoPart';

/**
 * The keys a clip answers on the web (board ClipWeb), under its credit: "Space pause · ← → 5 s · C captions ·
 * T transcript · F full screen", each key in a small outlined cap. Only on the web at the layout seam's tablet and desktop
 * classes, where a keyboard is likely; never at a phone's width, and never in the apps (design pass V4).
 */
export function VideoKeys({ inset }: { inset: number }) {
  const t = useReaderTheme();
  const { layoutClass } = useLayout('reader');
  if (!showsKeys(Platform.OS === 'web', layoutClass)) return null;
  return (
    <View style={[styles.row, { paddingHorizontal: inset }]} accessibilityLabel={`Keys: ${CLIP_KEYS.map((k) => `${k.keys === '← →' ? 'left and right arrows' : k.keys} ${k.does}`).join(', ')}`}>
      {CLIP_KEYS.map((k, i) => (
        <View key={k.keys} style={styles.item} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <Text style={[styles.cap, { color: t.ink, borderColor: t.control }]}>{k.keys}</Text>
          <Text style={[styles.does, { color: t.muted }]}>
            {k.does}
            {i < CLIP_KEYS.length - 1 ? ' ·' : ''}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 6, rowGap: 4 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cap: { borderWidth: 1, borderRadius: radius.xs, paddingHorizontal: 5, fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
  does: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
});
