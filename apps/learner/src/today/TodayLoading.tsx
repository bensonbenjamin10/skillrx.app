import { color, level, radius, space } from '@skillrx/tokens';
import { type AppLayout } from '@skillrx/ui';
import { StyleSheet, View, type DimensionValue } from 'react-native';

/**
 * Today while its plan loads (premium pass SH9): the shapes of the real page, in the page's own grid and at the cards'
 * real heights, so nothing jumps when it fills. The session keeps its ink; the week and the path are white cards at
 * level 1. Heights are the usual day's (a session with its topics, a week, a path with its next topic), measured on
 * the built app at 390, 834, 1194 and 1440 wide; the radii and gaps copy SessionCard, WeekCard, PathCard and
 * TodayScreen, so a change to those cards' padding must be measured again here. Not measured: an upright window too
 * narrow for the pair (the week uses its side-column height). A day off (no session) or nothing published (no path
 * card) still moves when it fills: the loader cannot know either in advance.
 */
export const TODAY_LOADING = {
  session: { phone: 341, wide: 379 },
  week: { phone: 160, wide: 164 },
  path: 252,
} as const;

export function TodayLoading({ layout }: { layout: AppLayout }) {
  const phone = layout.layoutClass === 'phone';
  const two = layout.columns === 2;
  const pair = layout.todayPair;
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
        <View style={[two ? styles.side : undefined, pair ? styles.pair : gap]}>
          <View style={[styles.card, pair ? styles.half : undefined, { height: pair ? TODAY_LOADING.path : phone ? TODAY_LOADING.week.phone : TODAY_LOADING.week.wide }]}>
            <Bone w={110} h={18} />
            <View style={styles.days}>
              {Array.from({ length: 7 }, (_, i) => (
                <Bone key={i} w={28} h={28} r={radius.pill} />
              ))}
            </View>
          </View>
          <View style={[styles.card, pair ? styles.half : undefined, { height: TODAY_LOADING.path }]}>
            <Bone w={110} h={18} />
            <Bone w="100%" h={6} r={3} />
            <Bone w="70%" h={14} />
            <View style={styles.grow} />
            <Bone w={120} h={12} />
            <Bone w="85%" h={16} />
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
  main: { flex: 3 },
  side: { flex: 2 },
  pair: { flexDirection: 'row', gap: space.xxl },
  half: { flex: 1 },
  session: { borderRadius: 20, backgroundColor: color.ink, padding: space.xl, gap: 14 },
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.card, ...level.card, padding: space.xl, gap: space.lg },
  days: { flexDirection: 'row', justifyContent: 'space-between', marginTop: space.md },
  grow: { flex: 1 },
});
