import { font, readerTheme } from '@skillrx/tokens';
import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

/** Text with what the doctor typed marked in yellow (boards LibFind*): `marks` are `[from, to)` ranges, in order. */
export function Marked({ text, marks, style, numberOfLines }: { text: string; marks: ReadonlyArray<readonly [number, number]>; style?: StyleProp<TextStyle>; numberOfLines?: number }) {
  if (!marks.length)
    return (
      <Text style={style} numberOfLines={numberOfLines}>
        {text}
      </Text>
    );
  const parts: { t: string; on: boolean }[] = [];
  let at = 0;
  for (const [a, b] of marks) {
    if (a > at) parts.push({ t: text.slice(at, a), on: false });
    parts.push({ t: text.slice(Math.max(a, at), b), on: true });
    at = Math.max(at, b);
  }
  if (at < text.length) parts.push({ t: text.slice(at), on: false });
  return (
    <Text style={style} numberOfLines={numberOfLines}>
      {parts.map((p, i) =>
        p.on ? (
          <Text key={i} style={styles.on}>
            {p.t}
          </Text>
        ) : (
          p.t
        ),
      )}
    </Text>
  );
}

const styles = StyleSheet.create({ on: { backgroundColor: readerTheme.white.keptWash, fontFamily: font.uiSemibold } });
