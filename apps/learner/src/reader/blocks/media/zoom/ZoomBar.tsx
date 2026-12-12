import { touchTarget } from '@skillrx/tokens';
import { Switch } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { room, roomText } from './room';

interface Props {
  title: string;
  onClose: () => void;
  /** Present on a labelled picture: whether the pins' names show on the picture. */
  labels?: { shown: boolean; onChange: (shown: boolean) => void };
  insets: { top: number; left: number; right: number };
}

/** The viewer's top bar (board "Picture zoom"): close, the picture's title, and on a labelled picture the Labels switch. */
export function ZoomBar({ title, onClose, labels, insets }: Props) {
  return (
    <View style={[styles.bar, { paddingTop: insets.top, height: 64 + insets.top, paddingLeft: 8 + insets.left, paddingRight: 8 + insets.right }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close the picture" onPress={onClose} style={styles.close}>
        <Text style={roomText.control}>✕</Text>
      </Pressable>
      <Text style={[roomText.title, styles.title]} numberOfLines={1} accessibilityRole="header">
        {title}
      </Text>
      {labels ? (
        <View style={styles.labels}>
          <Text style={roomText.control} importantForAccessibility="no" accessibilityElementsHidden>
            Labels
          </Text>
          <Switch value={labels.shown} onValueChange={labels.onChange} accessibilityLabel="Show labels" colors={{ on: room.switchOn, off: room.switchOff, thumb: room.ink }} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: room.black },
  close: { width: touchTarget, height: touchTarget, borderRadius: touchTarget / 2, backgroundColor: room.button, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, minWidth: 0 },
  labels: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: 10, paddingRight: 6 },
});
