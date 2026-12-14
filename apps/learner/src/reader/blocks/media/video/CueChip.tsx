import { font, stage, type } from '@skillrx/tokens';
import { StyleSheet, Text } from 'react-native';

/**
 * "Plays 0:42 to 1:30" over a video's picture (boards Rx2VideoPhone, Rx2VideoWeb): the part Rx's answer points at. It
 * sits on the picture, so it wears the boards' colours in every reading theme; under YouTube's name on a YouTube video.
 */
export function CueChip({ part, youtube }: { part: string; youtube: boolean }) {
  return (
    <Text style={[styles.chip, youtube ? styles.tube : null]} pointerEvents="none" importantForAccessibility="no" accessibilityElementsHidden>
      Plays {part}
    </Text>
  );
}

const styles = StyleSheet.create({
  chip: { position: 'absolute', left: 10, top: 10, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 8, overflow: 'hidden', backgroundColor: stage.chip, color: stage.onStage, fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line },
  tube: { top: 36 },
});
