import { color, radius, touchTarget } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useState } from 'react';
import { Platform, StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';

// The box's own outline is the ring: the browser's is not drawn inside it.
const NO_WEB_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as ViewStyle) : null;

interface Props {
  onPress: () => void;
  /** Another house link on the ink card (D-53: "Your weeks ›" on a day off); default "Skip to the note". */
  label?: string;
  hint?: string;
  /** Start was pressed and recall is loading: the same words, muted, and no tap. */
  disabled: boolean;
}

/**
 * Today's quiet way past recall (boards TodaySkip*, D-52): the house link on the ink card, "Skip to the note", under
 * "Start with recall". It opens today's note as "Start the topic" does; nothing is sent and the cards stay due. The
 * link's default teal is close to invisible on the ink, so the card's own quiet teal is passed. From the keyboard on
 * the web its box shows the 2-point ring in the same teal (the pattern `ShortcutsRow` has).
 */
export function SkipToNoteLink({ onPress, disabled, label = 'Skip to the note', hint = 'Opens today’s note. Your recall cards stay due.' }: Props) {
  const [ring, setRing] = useState(false);
  // Focus on the link reaches its box on the web; a tap or a click is not a reason for a ring.
  const focus = {
    onFocus: (e: { target: unknown }) => setRing(!!(e.target as { matches?: (selector: string) => boolean }).matches?.(':focus-visible')),
    onBlur: () => setRing(false),
  } as unknown as ViewProps;
  return (
    <View {...focus} style={[styles.box, ring && styles.ring]}>
      <Button
        variant="link"
        label={label}
        accessibilityLabel={label.replace(/ ›$/, '')}
        accessibilityHint={hint}
        onPress={onPress}
        disabled={disabled}
        colors={{ text: color.asideActive, disabledText: color.asideMuted }}
        style={NO_WEB_OUTLINE}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // The box hugs the link, centred under Start, so the ring is the link's own size.
  // At least 44 points tall (premium pass SH4), the link centred in it.
  box: { alignSelf: 'center', borderRadius: radius.sm, minHeight: touchTarget, justifyContent: 'center' },
  ring: { outlineStyle: 'solid', outlineWidth: 2, outlineColor: color.asideActive } as ViewStyle,
});
