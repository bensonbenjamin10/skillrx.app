import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { recallLabel, reopenLine, usedLine, type LibraryLimit } from '../../meter/limitView';
import { useStartRecall } from '../../recall/useStartRecall';

interface Props {
  limit: LibraryLimit;
  /** Today's cards due; 0 (or not known yet): no Recall. */
  due: number;
  onPlans: () => void;
  /** Stacked (a phone, the list beside the preview); otherwise the actions sit to the right of the words. */
  compact: boolean;
}

/**
 * The notes list at the daily limit, said once at the top (boards Main, ListTablet, ListPortrait, ListWeb; rule 1,
 * D-89): a grey panel, never amber. "Today’s 15 free minutes are used" over "Notes open again at 4 am. Your place is
 * saved.", with "Recall 8 cards · free" (recall is never metered) and "See plans". Every figure is the server's meter.
 */
export function LimitBanner({ limit, due, onPlans, compact }: Props) {
  const { starting, start } = useStartRecall();
  return (
    <View accessibilityLiveRegion="polite" style={[styles.box, compact ? styles.stack : styles.row]}>
      <View style={compact ? null : styles.words}>
        <Text style={styles.title}>{usedLine(limit.minutes)}</Text>
        <Text style={styles.line}>{reopenLine(limit.resetsAt)}</Text>
      </View>
      <View style={styles.actions}>
        {due > 0 ? <Button variant="link" busy={starting} label={starting ? 'Starting…' : recallLabel(due, false)} onPress={() => void start()} /> : null}
        <Button variant="link" label="See plans" onPress={onPlans} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingVertical: space.md, paddingHorizontal: space.lg, borderRadius: radius.lg, backgroundColor: color.meterTint },
  stack: { gap: space.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  words: { flex: 1 },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  line: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.lg },
});
