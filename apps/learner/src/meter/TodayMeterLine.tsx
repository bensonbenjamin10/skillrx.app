import type { Meter } from '@skillrx/contracts';
import { color, font, touchTarget, type } from '@skillrx/tokens';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSubscribe } from '../checkout/useSubscribe';
import { useSession } from '../session/context';
import { todayLine } from './model';
import { PlansSheet } from './PlansSheet';

/**
 * Today's quiet meter line (board "Today"): free reading left today, and Plans. Read from the server each time Today
 * comes into focus, and after subscribing from its Plans. Hidden with a plan, and while it cannot be read (it is a hint; the reader and the server decide).
 */
export function TodayMeterLine() {
  const { client } = useSession();
  const [meter, setMeter] = useState<Meter | null>(null);
  const [open, setOpen] = useState(false);
  // Subscribing from Today's Plans closes the sheet and reads the meter again: with a plan the line goes.
  const subscribe = useSubscribe(
    useCallback(() => {
      setOpen(false);
      client.billing
        .meter()
        .then((r) => setMeter(r.meter))
        .catch(() => undefined);
    }, [client]),
  );
  useFocusEffect(
    useCallback(() => {
      let live = true;
      client.billing
        .meter()
        .then((r) => live && setMeter(r.meter))
        .catch(() => undefined);
      return () => {
        live = false;
      };
    }, [client]),
  );
  const line = todayLine(meter, new Date());
  if (!line) return null;
  return (
    <View style={styles.row}>
      <Text style={styles.text}>{line}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="See plans" onPress={() => setOpen(true)} style={styles.link}>
        <Text style={styles.plans}>Plans</Text>
      </Pressable>
      <PlansSheet open={open} reason="browse" meter={meter} onClose={() => setOpen(false)} subscribe={subscribe} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 4 },
  text: { flex: 1, fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  link: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: 4 },
  plans: { fontFamily: font.uiSemibold, fontSize: type.small.size, color: color.teal },
});
