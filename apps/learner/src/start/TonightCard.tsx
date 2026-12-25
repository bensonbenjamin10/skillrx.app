import type { PublicPathPreview } from '@skillrx/contracts';
import { color, font, numerals, openNotes, radius, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

/** Tonight's free note, on teal: what she reads as soon as she is in. */
export function TonightCard({ note }: { note: NonNullable<PublicPathPreview['tonight']> }) {
  return (
    <View style={styles.card}>
      <Svg width={30} height={30} viewBox="0 0 24 24" fill="none" aria-hidden>
        <Path d="M6 3h9l4 4v14H6zM9 11h7M9 15h5" stroke={openNotes.sun} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
      <View style={styles.text}>
        <Text style={styles.small}>Free tonight, about {note.minutes} min</Text>
        <Text style={styles.title}>{note.title}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: space.md, paddingVertical: space.md, paddingHorizontal: space.lg, borderRadius: radius.lg, backgroundColor: color.teal },
  text: { flex: 1 },
  small: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.onAccentSoft, ...numerals },
  title: { fontFamily: font.uiSemibold, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.onAccent },
});
