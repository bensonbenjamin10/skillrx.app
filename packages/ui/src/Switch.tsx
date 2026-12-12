import { color } from '@skillrx/tokens';
import { Pressable, StyleSheet, View } from 'react-native';

/** The platform switch's size (iOS, 51×31), the one size on every screen (round 2, A33). */
export const SWITCH_SIZE = { width: 51, height: 31, thumb: 27 } as const;

export interface SwitchProps {
  value: boolean;
  /** Without it the switch is drawn only: its row takes the touch and carries the role (a `ChannelRow`). */
  onValueChange?: (next: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  /** Colours from a surface that is not the app frame (the reader's themes): on, off and thumb. Default: the app's. */
  colors?: { on: string; off: string; thumb: string };
}

/**
 * The one switch (round 2, A33): drawn the same on phone, tablet and web at the platform size, teal when on. A row
 * that toggles as a whole draws it without `onValueChange` and is itself the `switch` for a screen reader.
 */
export function Switch({ value, onValueChange, disabled, accessibilityLabel, colors }: SwitchProps) {
  const track = (
    <View style={[styles.track, { backgroundColor: value ? (colors?.on ?? color.teal) : (colors?.off ?? color.control) }, disabled && styles.off]}>
      <View style={[styles.thumb, colors && { backgroundColor: colors.thumb }, value ? styles.on : null]} />
    </View>
  );
  if (!onValueChange)
    return (
      <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {track}
      </View>
    );
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={accessibilityLabel} accessibilityState={{ checked: value, disabled: !!disabled }} aria-checked={value} disabled={disabled} onPress={() => onValueChange(!value)} hitSlop={7}>
      {track}
    </Pressable>
  );
}

const pad = (SWITCH_SIZE.height - SWITCH_SIZE.thumb) / 2;
const styles = StyleSheet.create({
  track: { width: SWITCH_SIZE.width, height: SWITCH_SIZE.height, borderRadius: SWITCH_SIZE.height / 2, padding: pad, justifyContent: 'center' },
  thumb: { width: SWITCH_SIZE.thumb, height: SWITCH_SIZE.thumb, borderRadius: SWITCH_SIZE.thumb / 2, backgroundColor: color.surface, shadowColor: color.ink, shadowOpacity: 0.2, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 2 },
  on: { transform: [{ translateX: SWITCH_SIZE.width - SWITCH_SIZE.thumb - pad * 2 }] },
  off: { opacity: 0.5 },
});
