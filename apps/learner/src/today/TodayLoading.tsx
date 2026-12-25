import { color, level, openNotes, radius, space } from '@skillrx/tokens';
import { type AppLayout, TODAY_SPLIT, useTodayLayout } from '@skillrx/ui';
import { StyleSheet, View, type DimensionValue } from 'react-native';
import { PAGE_EDGE } from './page/FrontPage';
import { Paper } from './page/Paper';

/**
 * Today while its plan loads (premium pass SH9; board StLoading): the shapes of the real page, in the page's own grid,
 * so little jumps when it fills: the paper with one blank page on it, the ink card, the week. Heights are the usual
 * day's, measured on the built app at 390, 834, 1194 and 1440 wide; the radii and gaps copy InkCard, WeekCard and
 * TodayScreen, so a change to those must be measured again here.
 */
export const TODAY_LOADING = {
  ink: { phone: 298, upright: 242, two: 312 },
  week: { phone: 361, upright: 362, two: 209 },
} as const;

export function TodayLoading({ layout, beside = false }: { layout: AppLayout; beside?: boolean }) {
  const phone = layout.layoutClass === 'phone';
  // Beside Plan with Rx the page is one column, as it is once it has loaded.
  const two = layout.columns === 2 && !beside;
  const at = useTodayLayout(layout, two);
  const size = phone ? 'phone' : two ? 'two' : 'upright';
  const page = (
    <View style={[styles.room, { height: at.room }]}>
      <View style={[styles.page, { width: at.page.width, height: at.page.height, padding: at.page.padX }]}>
        <Bone w="70%" h={24} />
        <Bone w="100%" h={14} />
        <Bone w="92%" h={14} />
        <Bone w="60%" h={14} />
      </View>
    </View>
  );
  const ink = (
    <View style={[styles.session, { height: TODAY_LOADING.ink[size] }]}>
      <Bone w={100} h={14} tint={color.sessionChip} />
      <Bone w="65%" h={24} tint={color.sessionChip} />
      <Bone w="50%" h={14} tint={color.sessionChip} />
      <View style={styles.grow} />
      <Bone w="100%" h={52} r={radius.lg} tint={color.sessionChip} />
    </View>
  );
  return (
    <View accessibilityRole="progressbar" accessibilityLabel="Loading today’s plan" accessibilityState={{ busy: true }} aria-busy style={phone ? styles.stackPhone : styles.stack}>
      <View style={phone ? styles.headPhone : styles.head}>
        <View style={phone ? styles.headTextPhone : styles.headText}>
          <Bone w={160} h={phone ? 19 : 14} tint={openNotes.night[0]} />
          <Bone w={phone ? 200 : 320} h={phone ? 40 : 34} tint={openNotes.night[0]} />
          {phone ? <Bone w={220} h={18} tint={openNotes.night[0]} /> : null}
        </View>
        <Bone w={phone ? 96 : 120} h={40} r={radius.pill} tint={openNotes.night[0]} />
      </View>
      <View style={two ? styles.desk : null}>
        <Paper foot={two ? { under: at.under } : { down: at.room }} />
        <View style={two ? styles.row : null}>
          {two ? null : page}
          <View style={two ? styles.ink : { marginTop: -at.overlap }}>{ink}</View>
          {two ? <View style={styles.pages}>{page}</View> : null}
        </View>
      </View>
      <View style={[styles.card, { height: TODAY_LOADING.week[size] }]}>
        <View style={styles.cardHead}>
          <Bone w={110} h={20} />
          <Bone w={120} h={14} />
        </View>
        <View style={styles.days}>
          {Array.from({ length: 7 }, (_, i) => (
            <Bone key={i} w={at.large ? 58 : 34} h={at.large ? 76 : 46} r={radius.sm} />
          ))}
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
  head: { zIndex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: space.xl - space.xxl + space.xs },
  headPhone: { zIndex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingTop: 9, marginBottom: space.md },
  headText: { gap: space.sm },
  headTextPhone: { gap: space.lg },
  desk: { marginBottom: space.xl },
  row: { flexDirection: 'row', gap: space.xxl, alignItems: 'center' },
  ink: { flex: TODAY_SPLIT.ink },
  pages: { flex: TODAY_SPLIT.pages },
  room: { alignItems: 'center' },
  page: { ...PAGE_EDGE, gap: 14 },
  session: { borderRadius: 24, backgroundColor: color.ink, padding: space.xl, gap: 14 },
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.card, ...level.card, padding: 18, overflow: 'hidden' },
  cardHead: { height: 28, marginBottom: space.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  // The days' names are not shaped: only their pages, where the pages will be.
  days: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 24 },
  grow: { flex: 1 },
});
