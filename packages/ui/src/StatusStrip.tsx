import { color, font, radius, space, type } from '@skillrx/tokens';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Button } from './Button';
import { announceProps } from './states';

export interface StatusStripProps {
  /** The status in one line: "Offline · showing your last plan". */
  text: string;
  /** One quiet way to answer it ("Try again"). */
  action?: { label: string; onPress: () => void };
}

/** The strip's height: a touch target, so its link needs no room of its own. */
export const STATUS_STRIP_HEIGHT = 44;

/**
 * A non-blocking status over content that is still there (round 2, A54): one 44-pt amber-tinted line, with at most one
 * link. It reads as status, never as content: no card, no title, nothing to dismiss. Announced politely.
 */
export function StatusStrip({ text, action }: StatusStripProps) {
  return (
    <View style={styles.strip} {...announceProps('status', Platform.OS === 'web')}>
      <View style={styles.dot} />
      <Text style={styles.text} numberOfLines={1}>{text}</Text>
      {action ? <Button variant="link" label={action.label} onPress={action.onPress} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    minHeight: STATUS_STRIP_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingLeft: space.md,
    paddingRight: space.xs,
    borderRadius: radius.md,
    backgroundColor: color.amberTint,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.amber },
  text: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.amberText },
});
