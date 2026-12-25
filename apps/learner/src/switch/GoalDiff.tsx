import type { PathProfile, SwitchPreviewResponse } from '@skillrx/contracts';
import { color, font, numerals, openNotes, radius, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { changePairs, keptLine } from './model';

interface Props {
  saved: PathProfile;
  finishBy: string | null;
  change: SwitchPreviewResponse;
  /** A newer change is being worked out: this one stays, quieter. */
  stale: boolean;
}

/** What the change does, held over the button (ADR-0042 point 6): old struck through, new beside it, and what stays. */
export function GoalDiff({ saved, finishBy, change, stale }: Props) {
  return (
    <View style={[styles.box, stale && styles.stale]} accessibilityLiveRegion="polite">
      <View style={styles.pairs}>
        {changePairs(saved, finishBy, change).map((p) => (
          <View key={p.label} style={styles.pair} accessible accessibilityLabel={`${p.label}: ${p.now}${p.was ? `, was ${p.was}` : ''}`}>
            <Text style={styles.label}>{p.label}</Text>
            <View style={styles.values}>
              {p.was ? <Text style={styles.was}>{p.was}</Text> : null}
              <Text style={styles.now}>{p.now}</Text>
            </View>
          </View>
        ))}
      </View>
      <Text style={styles.kept}>{keptLine(change)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginBottom: space.sm, paddingVertical: 10, paddingHorizontal: space.md, borderRadius: radius.lg, backgroundColor: openNotes.lateTint, gap: space.xs },
  stale: { opacity: 0.5 },
  pairs: { flexDirection: 'row', gap: space.md },
  pair: { flex: 1 },
  label: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  values: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 6 },
  was: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.lead.line, color: color.textSecondary, textDecorationLine: 'line-through', ...numerals },
  now: { fontFamily: font.heading, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.ink, ...numerals },
  kept: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
});
