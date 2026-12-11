import type { Span } from '@skillrx/contracts';
import { font } from '@skillrx/tokens';
import { Text, type StyleProp, type TextStyle } from 'react-native';
import { useReaderTheme } from '../theme';

/**
 * Rich text: bold, italic and concept runs. A concept is drawn with its quiet underline, as plain text: the peek card it
 * will open is R1-20, and a link that does nothing is worse than none. `serif` is note prose (Source Serif), otherwise
 * the UI face. `spanStyle` goes on every run (each run is its own element on the web, so a wrap rule must reach it).
 */
export function Rich({ spans, style, spanStyle, serif, children }: { spans: readonly Span[]; style?: StyleProp<TextStyle>; spanStyle?: StyleProp<TextStyle>; serif?: boolean; children?: React.ReactNode }) {
  const t = useReaderTheme();
  return (
    <Text style={style}>
      {spans.map((s, i) => (
        <Text
          key={i}
          style={[
            spanStyle,
            s.bold && { fontFamily: serif ? font.noteSemibold : font.uiSemibold },
            s.italic && { fontStyle: 'italic' },
            s.concept && { textDecorationLine: 'underline', textDecorationColor: t.tealLine },
          ]}
        >
          {s.text}
        </Text>
      ))}
      {children}
    </Text>
  );
}
