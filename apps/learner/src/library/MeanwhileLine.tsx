import { color, font, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { BACK_TO_OWN, meanwhileLine } from './view';

/** In a subject opened meanwhile: the line that says so, and the way back to her own (in every state of the page). */
export function MeanwhileLine({ name, onBack, gutter = 20 }: { name: string; onBack: () => void; gutter?: number }) {
  return (
    <View style={[styles.box, { paddingHorizontal: gutter }]}>
      <Text style={styles.text}>{meanwhileLine(name)}</Text>
      <Button variant="link" label={BACK_TO_OWN} onPress={onBack} style={styles.back} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingTop: space.xs, paddingBottom: space.xs },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
  back: { alignSelf: 'flex-start', marginLeft: -space.sm },
});
