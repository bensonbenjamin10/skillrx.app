import { font, numerals } from '@skillrx/tokens';
import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';
import { emphasis } from './emphasis';

/** A server sentence with the board's bold parts (OP4), as one Text so it reads and wraps as one line. */
export function Emphasised({ line, style }: { line: string; style: StyleProp<TextStyle> }) {
  return (
    <Text style={style}>
      {emphasis(line).map((p, i) => (p.strong ? <Text key={i} style={styles.strong}>{p.text}</Text> : p.text))}
    </Text>
  );
}

const styles = StyleSheet.create({ strong: { fontFamily: font.uiSemibold, ...numerals } });
