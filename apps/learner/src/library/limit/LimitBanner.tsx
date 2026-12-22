import { color, font, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { recallLabel, reopenLine, usedLine, type LibraryLimit } from '../../meter/limitView';
import { useStartRecall } from '../../recall/useStartRecall';

interface Props {
  limit: LibraryLimit;
  /** Today's cards due; 0 (or not known yet): no Recall. */
  due: number;
  onPlans: () => void;
  gutter: number;
}

/**
 * The notes list at the daily limit, said once at the top (board LibraryPhoneLimit; rule 1, D-89): a grey band across the
 * page, never amber. "Today’s 15 free minutes are used" over "Notes open again at 4 am. Your place is saved.", with
 * "Recall 8 cards · free" (recall is never metered) and "See plans". Every figure is the server's meter.
 */
export function LimitBanner({ limit, due, onPlans, gutter }: Props) {
  const { starting, start } = useStartRecall();
  return (
    <View accessibilityLiveRegion="polite" style={[styles.band, { paddingHorizontal: gutter }]}>
      <Text style={styles.title}>{usedLine(limit.minutes)}</Text>
      <Text style={styles.line}>{reopenLine(limit.resetsAt)}</Text>
      <View style={styles.actions}>
        {due > 0 ? <Button variant="link" busy={starting} label={starting ? 'Starting…' : recallLabel(due, false)} onPress={() => void start()} style={styles.first} /> : null}
        <Button variant="link" label="See plans" onPress={onPlans} style={due > 0 ? undefined : styles.first} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: { paddingTop: space.md, paddingBottom: space.xs, backgroundColor: color.meterTint },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  line: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.lg },
  // A link's own padding is given back, so its words start on the page's edge.
  first: { marginLeft: -space.sm },
});
