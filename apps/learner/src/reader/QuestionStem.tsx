import type { Span } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { StyleSheet } from 'react-native';
import { Rich } from './blocks/Rich';
import { useReaderTheme } from './theme';

/** A question's stem, the same wherever a question is asked (the warm-up, a quick check, Ask Rx's "Check me"). `large`: in the note on tablet and web. */
export function QuestionStem({ spans, large = false }: { spans: readonly Span[]; large?: boolean }) {
  const t = useReaderTheme();
  return <Rich spans={spans} style={[styles.stem, large && styles.large, { color: t.ink }]} />;
}

const styles = StyleSheet.create({
  stem: { fontFamily: font.uiSemibold, fontSize: type.lead.size, lineHeight: type.lead.line },
  large: { fontSize: type.asideWide.size, lineHeight: type.asideWide.line },
});
