import type { Span } from '@skillrx/contracts';
import { font } from '@skillrx/tokens';
import { Text, type StyleProp, type TextStyle } from 'react-native';

/** A card's rich text (bold and italic runs) in the app's colours; recall is drawn on the app frame, not a reader theme. */
export function RichLine({ spans, style, serif }: { spans: readonly Span[]; style?: StyleProp<TextStyle>; serif?: boolean }) {
  return (
    <Text style={style}>
      {spans.map((s, i) => (
        <Text key={i} style={[s.bold && { fontFamily: serif ? font.noteSemibold : font.uiSemibold }, s.italic && { fontStyle: 'italic' }]}>
          {s.text}
        </Text>
      ))}
    </Text>
  );
}
