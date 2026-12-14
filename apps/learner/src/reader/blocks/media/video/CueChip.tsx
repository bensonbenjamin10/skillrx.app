import { font, stage, type } from '@skillrx/tokens';
import { StyleSheet, Text } from 'react-native';
import { cueChipWords } from './videoFoot';

/**
 * "Plays 0:42 to 1:30" over a video's picture (boards Rx2VideoPhone, Rx2VideoWeb): the part Rx's answer points at; while
 * that part plays, "Rx · 0:12 to 0:40" (board ClipStates "Rx plays a range inside it", design pass V2). It sits on the picture, so it wears the boards' colours in every reading theme; under YouTube's name on a YouTube video.
 */
export function CueChip({ part, youtube, playing = false }: { part: string; youtube: boolean; playing?: boolean }) {
  return (
    <Text style={[styles.chip, youtube ? styles.tube : null]} pointerEvents="none" importantForAccessibility="no" accessibilityElementsHidden>
      {cueChipWords(part, playing)}
    </Text>
  );
}

const styles = StyleSheet.create({
  chip: { position: 'absolute', left: 10, top: 10, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 8, overflow: 'hidden', backgroundColor: stage.chip, color: stage.onStage, fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line },
  tube: { top: 36 },
});
