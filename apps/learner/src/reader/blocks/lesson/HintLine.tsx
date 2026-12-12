import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text } from 'react-native';
import { useReaderTheme } from '../../theme';

/** The step's hint, once the doctor asked for it. */
export function HintLine({ hint }: { hint: string }) {
  const t = useReaderTheme();
  return (
    <Text accessibilityLiveRegion="polite" style={[styles.hint, { color: t.secondary }]}>
      <Text style={styles.label}>Hint: </Text>
      {hint}
    </Text>
  );
}

const styles = StyleSheet.create({
  hint: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  label: { fontFamily: font.uiSemibold },
});
