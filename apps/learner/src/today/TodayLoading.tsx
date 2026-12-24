import { color, level, radius, space } from '@skillrx/tokens';
import { type AppLayout } from '@skillrx/ui';
import { StyleSheet, View, type DimensionValue } from 'react-native';

/**
 * Today while its plan loads (premium pass SH9; board StLoading): the shapes of the real page, in the page's own grid,
 * so little jumps when it fills. The session keeps its ink; the week is a white card with its seven days and four rows.
 * Heights are the usual day's, measured on the built app at 390, 834, 1194 and 1440 wide with a whole book on the path;
 * the radii and gaps copy SessionCard, WeekCard and TodayScreen, so a change to those must be measured again here. A
 * week holds as many rows as its days do, so its foot can still move; it is the page's last card but one line.
 */
export const TODAY_LOADING = {
  session: { phone: 389, wide: 339 },
  week: { phone: 594, wide: 580 },
} as const;
const ROWS = 4;

export function TodayLoading({ layout, beside = false }: { layout: AppLayout; beside?: boolean }) {
  const phone = layout.layoutClass === 'phone';
  // Beside Plan with Rx the page is one column, as it is once it has loaded.
  const two = layout.columns === 2 && !beside;
  const gap = phone ? styles.stackPhone : styles.stack;
  return (
    <View accessibilityRole="progressbar" accessibilityLabel="Loading today’s plan" accessibilityState={{ busy: true }} aria-busy style={gap}>
      <View style={phone ? styles.headPhone : styles.head}>
        <View style={phone ? styles.headTextPhone : styles.headText}>
          <Bone w={160} h={phone ? 19 : 14} />
          <Bone w={phone ? 200 : 320} h={phone ? 40 : 34} />
          {phone ? <Bone w={220} h={18} /> : null}
        </View>
        <Bone w={phone ? 96 : 120} h={40} r={radius.pill} />
      </View>
      {/* Under the head the grid's gaps are the page's: `xxl` at every size. */}
      <View style={two ? styles.row : styles.stack}>
        {/* The session's padding sits inside a plain column, so the two columns share the width as the page's do. */}
        <View style={two ? styles.main : undefined}>
        <View style={[styles.session, { height: phone ? TODAY_LOADING.session.phone : TODAY_LOADING.session.wide }]}>
          <Bone w={140} h={14} tint={color.sessionChip} />
          <Bone w="70%" h={14} tint={color.sessionChip} />
          <Bone w="55%" h={22} tint={color.sessionChip} />
          <View style={styles.grow} />
          <Bone w="100%" h={52} r={radius.lg} tint={color.sessionChip} />
        </View>
        </View>
        <View style={two ? styles.side : undefined}>
          <View style={[styles.card, { height: phone ? TODAY_LOADING.week.phone : TODAY_LOADING.week.wide }]}>
            <View style={styles.cardHead}>
              <Bone w={110} h={20} />
              <Bone w={120} h={14} />
            </View>
            <View style={styles.days}>
              {Array.from({ length: 7 }, (_, i) => (
                <Bone key={i} w={28} h={28} r={radius.pill} />
              ))}
            </View>
            {Array.from({ length: ROWS }, (_, i) => (
              <View key={i} style={styles.weekRow}>
                <Bone w="62%" h={14} />
                <Bone w="80%" h={12} />
              </View>
            ))}
            <View style={styles.weekFoot}>
              <Bone w="90%" h={14} />
              <Bone w="60%" h={14} />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

function Bone({ w, h, r = radius.xs, tint = color.skeleton }: { w: DimensionValue; h: number; r?: number; tint?: string }) {
  return <View style={{ width: w, height: h, borderRadius: r, backgroundColor: tint }} />;
}

const styles = StyleSheet.create({
  stack: { gap: space.xxl },
  stackPhone: { gap: 14 },
  // The head's height as the real one's (measured), so the first card's shape stands where the card will.
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: space.xl - space.xxl + space.xs },
  headPhone: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingTop: 9, marginBottom: space.md },
  headText: { gap: space.sm },
  headTextPhone: { gap: space.lg },
  row: { flexDirection: 'row', gap: space.xxl, alignItems: 'flex-start' },
  main: { flex: 58 },
  side: { flex: 42 },
  session: { borderRadius: 20, backgroundColor: color.ink, padding: space.xl, gap: 14 },
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.card, ...level.card, padding: 18, overflow: 'hidden' },
  cardHead: { height: 28, marginBottom: space.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  // The days' names are not shaped: only their dots, where the dots will be.
  days: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 24, marginBottom: space.lg },
  weekRow: { height: 58, justifyContent: 'center', gap: space.sm, borderTopWidth: 1, borderTopColor: color.border },
  weekFoot: { marginTop: 'auto', gap: space.sm, paddingBottom: space.xxxl },
  grow: { flex: 1 },
});
