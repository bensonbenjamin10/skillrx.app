import type { ThisWeek } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Button, RxMark } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { lastWordsTogether } from './labels';

export interface WeekActions {
  /** Opens Plan with Rx. */
  onChange: () => void;
  /** Puts the set days back to the daily time. */
  onClear: () => void;
  /** Held while a write is out, and while the plan on screen was read before the last write. */
  held: boolean;
}

/**
 * The foot of the week card (ADR-0036): Rx's one line on the year ahead, the set days in words, and the doors to change
 * them (Plan with Rx) and to clear them, the latter only while days are named (D-67 rules 8 and 10).
 */
export function WeekFoot({ week, actions }: { week: ThisWeek; actions: WeekActions }) {
  if (!week.line) return null;
  return (
    <View style={styles.foot}>
      <View style={styles.rx}>
        <RxMark size={24} />
        <View style={styles.words}>
          <Text style={styles.line}>{lastWordsTogether(week.line)}</Text>
          {week.weeksLine ? <Text style={styles.weeks}>{week.weeksLine}</Text> : null}
        </View>
      </View>
      <View style={styles.actions}>
        <Button variant="link" label="Change this ›" accessibilityLabel="Change your weeks with Rx" onPress={actions.onChange} disabled={actions.held} />
        {week.weeksLine ? <Button variant="link" label="Clear" accessibilityLabel="Clear your weeks" accessibilityHint="Your set days go back to your daily time." colors={{ text: color.ink }} onPress={actions.onClear} disabled={actions.held} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  foot: { paddingTop: 14, borderTopWidth: 1, borderTopColor: color.border },
  rx: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  words: { flex: 1, gap: space.xs },
  line: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  weeks: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  // Under Rx's words: the link's words at their left edge (the mark is 24 wide and 10 from them; the link pads 8).
  actions: { flexDirection: 'row', gap: space.sm, marginLeft: 34 - space.sm },
});
