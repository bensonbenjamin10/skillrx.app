import { color, font, radius, space, type } from '@skillrx/tokens';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useSession } from '../session/context';
import { useStartRecall } from './useStartRecall';

/**
 * "Do your 6 due cards now · free" on the limit sheet (board "Limit"): recall is never metered, so a doctor whose free
 * reading is used up can still do today's cards. The count is Today's (read only, never opens the session); with none
 * due, or while it loads, nothing is shown. `onLeave` closes the sheet before recall opens.
 */
export function DueCardsButton({ open, onLeave }: { open: boolean; onLeave: () => void }) {
  const { client } = useSession();
  const [due, setDue] = useState(0);
  const { starting, start } = useStartRecall();
  useEffect(() => {
    if (!open) return;
    let live = true;
    void client.path
      .today()
      .then((r) => live && setDue(r.today?.recall?.cards ?? 0))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [client, open]);
  if (!due) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy: starting }}
      onPress={() => {
        onLeave();
        void start();
      }}
      style={({ pressed }) => [styles.button, pressed && styles.dim]}
    >
      <Text style={styles.text}>{starting ? 'Starting…' : `Do your ${due} due ${due === 1 ? 'card' : 'cards'} now · free`}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, borderRadius: radius.lg, borderWidth: 1.5, borderColor: color.teal, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.lg },
  text: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.tealText },
  dim: { opacity: 0.85 },
});
