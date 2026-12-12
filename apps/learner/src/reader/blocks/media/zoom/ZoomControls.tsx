import { touchTarget } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { percent } from './zoomMath';
import { room, roomText } from './room';

interface Props {
  scale: number;
  onZoomOut: () => void;
  onZoomIn: () => void;
  onFit: () => void;
}

/** The control pill under the picture (board "Picture zoom"): −, the scale, +, Fit. Each a 44-point target. */
export function ZoomControls({ scale, onZoomOut, onZoomIn, onFit }: Props) {
  return (
    <View style={styles.pill}>
      <Pressable accessibilityRole="button" accessibilityLabel="Zoom out" disabled={scale <= 1} onPress={onZoomOut} style={[styles.button, scale <= 1 && styles.dim]}>
        <Text style={roomText.control}>−</Text>
      </Pressable>
      <Text style={[roomText.control, styles.scale]} accessibilityLiveRegion="polite" accessibilityLabel={`Zoom ${percent(scale)}`}>
        {percent(scale)}
      </Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Zoom in" disabled={scale >= 4} onPress={onZoomIn} style={[styles.button, scale >= 4 && styles.dim]}>
        <Text style={roomText.control}>+</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Fit to screen" onPress={onFit} style={[styles.button, styles.fit]}>
        <Text style={roomText.control}>Fit</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 6, borderRadius: 28, backgroundColor: room.glass },
  button: { width: touchTarget, height: touchTarget, borderRadius: touchTarget / 2, backgroundColor: room.button, alignItems: 'center', justifyContent: 'center' },
  fit: { width: 56 },
  dim: { opacity: 0.4 },
  scale: { width: 56, textAlign: 'center', fontVariant: ['tabular-nums'] },
});
