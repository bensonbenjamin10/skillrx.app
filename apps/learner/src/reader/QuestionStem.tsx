import type { Span } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { StyleSheet } from 'react-native';
import { Rich } from './blocks/Rich';
import { useReaderTheme } from './theme';

/**
 * A question's stem, the same wherever a question is asked in the note (the warm-up, a quick check): one face and one
 * size, so the two read as the same kind of thing (round 4, R4-04).
 */
export function QuestionStem({ spans }: { spans: readonly Span[] }) {
  const t = useReaderTheme();
  return <Rich spans={spans} style={[styles.stem, { color: t.ink }]} />;
}

const styles = StyleSheet.create({
  stem: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line },
});
