import { font } from '@skillrx/tokens';
import { BUTTON_SIZE } from '@skillrx/ui';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { readerQuietButtons, useReaderTheme } from '../theme';

const MD = BUTTON_SIZE.md;

/**
 * Where Save as card stood once the card is hers (board LinkStates "Card saved"; design pass on PR 165, F1): the quiet
 * secondary button's look (its fill, its outline, ink words) with a teal ✓, never the grey of a button that cannot be
 * pressed yet. It does nothing on a tap; a screen reader hears "In your cards".
 */
export function InYourCards({ style }: { style?: StyleProp<ViewStyle> }) {
  const t = useReaderTheme();
  const c = readerQuietButtons(t);
  return (
    <View accessible accessibilityLabel="In your cards" style={[styles.box, { backgroundColor: c.surface, borderColor: c.accent }, style]}>
      <Text style={[styles.label, { color: c.text }]}>
        In your cards <Text style={{ color: t.teal }}>✓</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { minHeight: MD.height, borderRadius: MD.radius, paddingHorizontal: MD.padding, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: font.uiSemibold, fontSize: MD.font, lineHeight: MD.line, textAlign: 'center' },
});
