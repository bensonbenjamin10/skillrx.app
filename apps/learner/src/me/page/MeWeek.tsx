import { color, font, numerals, openNotes, radius, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { MeIcon } from './MeIcon';
import { MeSection } from './MeSection';
import { weekSaid, type WeekTile } from './model';

/** This week as seven pages: a tick on each day she studied, how many notes where it was more than one, today ringed. */
export function MeWeek({ tiles }: { tiles: readonly WeekTile[] }) {
  return (
    <MeSection title="This week">
      <View accessible accessibilityRole="image" accessibilityLabel={weekSaid(tiles)} style={styles.row}>
        {tiles.map((t) => (
          <View key={t.date} style={styles.day}>
            <View style={[styles.ring, t.today && styles.now]}>
              <View style={[styles.page, t.done && styles.done]}>
                {t.done ? <MeIcon name="check" tint={color.onAccent} size={18} weight={2.4} /> : t.off ? <Text style={styles.off} numberOfLines={1}>Off</Text> : null}
              </View>
              {t.read > 1 ? <View style={styles.badge}><Text allowFontScaling={false} style={styles.count}>{t.read}</Text></View> : null}
            </View>
            <Text style={[styles.name, t.today && styles.today]} numberOfLines={1}>{t.day}</Text>
          </View>
        ))}
      </View>
    </MeSection>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 3 },
  day: { flex: 1, minWidth: 0, alignItems: 'stretch', gap: space.xs },
  ring: { padding: 2, borderRadius: radius.md + 1, borderWidth: 2, borderColor: 'transparent' },
  now: { borderColor: openNotes.badge },
  page: { height: 52, borderRadius: radius.sm, borderWidth: 1.5, borderColor: color.line, backgroundColor: color.frame, alignItems: 'center', justifyContent: 'center' },
  done: { backgroundColor: color.teal, borderColor: color.teal },
  off: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  badge: { position: 'absolute', top: -6, right: -4, minWidth: 20, height: 20, paddingHorizontal: 5, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: openNotes.badge },
  count: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: 20, color: color.ink, ...numerals },
  name: { textAlign: 'center', fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  today: { fontFamily: font.uiSemibold, color: color.ink },
});
