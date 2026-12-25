import type { TodayPage } from '@skillrx/contracts';
import { color, font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View, type Animated } from 'react-native';
import { Wipe } from './Wipe';

/**
 * The note's first words on its open page, the ones the note sets in bold run over with a highlighter. The yellow is
 * the same words laid under them with no ink of their own, so it follows every line break; it comes in from the left.
 */
export function PageLead({ lead, mark, width, large, lines }: { lead: TodayPage['lead']; mark: Animated.Value; width: number; large: boolean; /** At most so many, where a figure needs the room under them. */ lines?: number }) {
  const size = large ? styles.large : styles.small;
  return (
    <View style={{ width }}>
      <Wipe on={mark} width={width} style={styles.under}>
        <Text aria-hidden allowFontScaling={false} numberOfLines={lines} style={[styles.words, size, styles.clear]}>
          {lead.map((r, i) => <Text key={i} style={r.key ? styles.key : null}>{r.text}</Text>)}
        </Text>
      </Wipe>
      <Text allowFontScaling={false} numberOfLines={lines} style={[styles.words, size]}>
        {lead.map((r) => r.text).join('')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  under: { position: 'absolute', top: 0, left: 0 },
  words: { fontFamily: font.note, color: color.text },
  small: { fontSize: type.body.size, lineHeight: 26 },
  large: { fontSize: type.headline.size, lineHeight: 32 },
  clear: { color: 'transparent' },
  key: { backgroundColor: color.sessionMark },
});
