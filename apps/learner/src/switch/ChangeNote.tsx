import type { PathProfile } from '@skillrx/contracts';
import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PreviewStrip } from '../onboarding/PreviewStrip';
import { changeLines, NO_CHANGE } from './model';
import type { Preview } from './useSwitch';

interface Props {
  saved: PathProfile;
  preview: Preview;
  /** A resident switching in has not said their year yet. */
  needsYear: boolean;
  wide: boolean;
  onRetry: () => void;
}

/**
 * The grey note under the goals (board "Switch"): "No change yet…" until the doctor picks something, then what the
 * server says the switch changes (weeks left, daily time, Today, what stays) and the path at that daily time.
 */
export function ChangeNote({ saved, preview, needsYear, wide, onRetry }: Props) {
  if (needsYear) return <Text style={styles.note}>Choose your year of residency to see what changes.</Text>;
  if (preview.state === 'error')
    return (
      <View style={[styles.box, styles.row]}>
        <Text accessibilityRole="alert" style={[styles.text, styles.error]}>{preview.message}</Text>
        <Pressable accessibilityRole="button" onPress={onRetry} style={styles.retry}>
          <Text style={styles.link}>Try again</Text>
        </Pressable>
      </View>
    );
  if (preview.state === 'loading')
    return <View style={[styles.box, styles.bone]} accessibilityRole="progressbar" accessibilityLabel="Working out what changes" />;
  if (preview.state === 'none' || !preview.data.changed) return <Text style={styles.note}>{NO_CHANGE}</Text>;
  const p = preview.data;
  return (
    <View style={styles.stack} accessibilityLiveRegion="polite">
      <View style={styles.box}>
        {changeLines(saved, p).map((l) => <Text key={l} style={styles.text}>{l}</Text>)}
      </View>
      {p.profile.preview && p.profile.dailyMinutes ? <PreviewStrip preview={p.profile.preview} minutes={p.profile.dailyMinutes} wide={wide} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space.sm },
  box: { backgroundColor: color.frame, borderRadius: radius.md, paddingVertical: space.md, paddingHorizontal: 14, gap: 2 },
  note: { backgroundColor: color.frame, borderRadius: radius.md, paddingVertical: space.md, paddingHorizontal: 14, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  error: { flex: 1, color: color.danger },
  retry: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: space.sm },
  link: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.teal },
  bone: { height: 88, backgroundColor: color.skeleton },
});
