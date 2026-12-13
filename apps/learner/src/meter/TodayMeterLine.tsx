import type { Meter } from '@skillrx/contracts';
import { color, font, radius, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSubscribe } from '../checkout/useSubscribe';
import { todayLine } from './model';
import { PlansSheet } from './PlansSheet';

/**
 * Today's meter row (board "Today"; round 2, A40): free reading left today, and "See plans ›" on the same line, on its own quiet card. The meter is Today's (`useTodayMeter`),
 * read again after subscribing from these Plans. Hidden with a plan, and while it cannot be read (it is a hint; the
 * reader and the server decide).
 */
export function TodayMeterLine({ meter, reload }: { meter: Meter | null; reload: () => void }) {
  const [open, setOpen] = useState(false);
  // Subscribing from Today's Plans closes the sheet and reads the meter again: with a plan the line goes.
  const subscribe = useSubscribe(
    useCallback(() => {
      setOpen(false);
      reload();
    }, [reload]),
  );
  const line = todayLine(meter, new Date());
  if (!line) return null;
  return (
    <View style={styles.row}>
      <Text style={styles.text}>{line}</Text>
      <Button variant="link" label="See plans ›" accessibilityLabel="See plans" onPress={() => setOpen(true)} />
      <PlansSheet open={open} reason="browse" meter={meter} onClose={() => setOpen(false)} subscribe={subscribe} />
    </View>
  );
}

const styles = StyleSheet.create({
  // The link pads its own sides by 8: its words end 20 from the card's edge, in line with the path card's count.
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingLeft: 20, paddingRight: 12, minHeight: 52, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.card },
  text: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
});
