import { font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useReaderTheme } from '../theme';
import { LISTEN_CHROME } from './chrome';
import { listenLine } from './line';

const lineBlock = () => listenLine.get()?.block ?? null;

/**
 * "Back to the reading line" (board ListenStates2, "You scrolled away from the reading line"): the voice carries on,
 * the page stops following until the doctor taps this, in the reader's one pill slot. The arrow points to the line,
 * read as the line moves (review L4); `here` is the block on the screen's reading line.
 */
export function BackToLinePill({ ids, here, onPress }: { ids: readonly string[]; here: string | null; onPress: () => void }) {
  const t = useReaderTheme();
  const block = useSyncExternalStore(listenLine.subscribe, lineBlock, lineBlock);
  if (!block) return null;
  const up = ids.indexOf(block) < (here ? ids.indexOf(here) : -1);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Back to the reading line, ${up ? 'above' : 'below'}`}
      onPress={onPress}
      style={({ pressed }) => [styles.pill, LISTEN_CHROME.shadow, { backgroundColor: pressed ? t.ink : t.float, borderColor: t.floatEdge, shadowColor: t.floatShadow }]}
    >
      <Text style={[styles.text, { color: t.onFloat }]}>{`${up ? '↑' : '↓'}  Back to the reading line`}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: { minHeight: touchTarget, paddingHorizontal: space.lg, borderWidth: 1, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  text: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
});
