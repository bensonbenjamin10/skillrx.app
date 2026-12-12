import { font, touchTarget, type } from '@skillrx/tokens';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import { ZoomIcon } from '../ZoomIcon';
import { room } from './room';

/** Touch says tap; the web says Zoom (boards "Reader with media", web). */
const LABEL = Platform.OS === 'web' ? 'Zoom' : 'Tap to zoom';

/** The chip in a picture's corner that opens the zoom viewer: dark glass and white ink in every theme, on the picture. */
export function ZoomChip({ onPress }: { onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Zoom the picture" onPress={onPress} style={styles.chip} hitSlop={4}>
      <ZoomIcon tint={room.ink} />
      <Text style={styles.label}>{LABEL}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    height: touchTarget,
    paddingHorizontal: 14,
    borderRadius: touchTarget / 2,
    backgroundColor: 'rgba(15,27,45,0.78)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: room.ink },
});
