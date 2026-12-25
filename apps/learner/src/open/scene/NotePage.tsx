import { color, font, openNotes as c, type } from '@skillrx/tokens';
import { NOTE_PAGE } from '@skillrx/ui';
import { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Moving } from './Moving';
import { NoteFigure } from './NoteFigure';
import { PAGES } from './pages';
import { doneTrack, markTrack, pageTrack, shadeTrack, tickTrack } from './track';

/**
 * One page of the scene, drawn 300 wide and scaled: a real title, its three key lines being marked, its figure, and
 * the row that ticks when it has been read. Its type never follows the text size setting: it is a picture of a page.
 */
export const NotePage = memo(function NotePage({ page, width, top }: { page: number; width: number; top: number | undefined }) {
  const p = PAGES[page]!;
  const t = useMemo(
    () => ({ page: pageTrack(page, width, NOTE_PAGE.width), shade: shadeTrack(page), marks: [0, 1, 2].map((l) => markTrack(page, l)), done: doneTrack(page), tick: tickTrack(page) }),
    [page, width],
  );
  return (
    <Moving track={t.page} style={[styles.page, top === undefined ? null : { zIndex: top }]}>
      <Text allowFontScaling={false} numberOfLines={1} style={styles.title}>{p.title}</Text>
      <View style={styles.rule} />
      <View style={styles.lines}>
        {p.lines.map((l, i) => (
          <View key={l} style={styles.line}>
            <Moving track={t.marks[i]!} style={styles.mark} />
            <Text allowFontScaling={false} numberOfLines={1} style={styles.words}>{l}</Text>
          </View>
        ))}
      </View>
      <NoteFigure page={page} kind={p.figure} />
      <View style={styles.bones}>
        {BONES.map((w) => <View key={w} style={[styles.bone, { width: w }]} />)}
      </View>
      <View style={styles.row}>
        <Moving track={t.done} style={styles.rowDone} />
        <View style={styles.rowLine} />
        <Moving track={t.done} style={[styles.rowLine, styles.rowLineDone]} />
        <Moving track={t.tick} style={styles.tick}>
          <Svg width={26} height={26}><Path d="M8 13l4 4 7-9" stroke={color.onAccent} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
        </Moving>
      </View>
      <Moving track={t.shade} style={styles.shade} />
    </Moving>
  );
});

const BONES = [252, 238, 170] as const;

const styles = StyleSheet.create({
  page: {
    position: 'absolute', top: 0, left: -NOTE_PAGE.width / 2, width: NOTE_PAGE.width, height: NOTE_PAGE.height,
    paddingHorizontal: 24, paddingTop: 22, borderRadius: 14, backgroundColor: color.surface, transformOrigin: 'center top',
    boxShadow: `0px 12px 26px ${c.shadow}`,
  },
  title: { height: 28, fontFamily: font.headingBold, fontSize: type.headline.size, lineHeight: type.title.line, color: color.ink },
  rule: { width: 74, height: 5, marginTop: 8, borderRadius: 2, backgroundColor: color.tealLine },
  lines: { marginTop: 10, height: 87 },
  line: { height: 26, justifyContent: 'center', alignSelf: 'flex-start' },
  mark: { position: 'absolute', top: 2, bottom: 2, left: -3, right: -3, borderRadius: 3, backgroundColor: c.mark, transformOrigin: 'left center' },
  words: { fontFamily: font.note, fontSize: type.body.size, lineHeight: 24, color: color.text },
  bones: { marginTop: 20, gap: 10 },
  bone: { height: 7, borderRadius: 3, backgroundColor: c.bone },
  row: { position: 'absolute', left: 24, right: 24, bottom: 22, height: 40, borderRadius: 10, overflow: 'hidden', backgroundColor: color.stateChip, justifyContent: 'center' },
  rowDone: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: color.tealTint },
  rowLine: { position: 'absolute', left: 14, width: 130, height: 7, borderRadius: 3, backgroundColor: c.boneQuiet },
  rowLineDone: { backgroundColor: color.teal },
  tick: { position: 'absolute', right: 13, width: 26, height: 26, borderRadius: 13, backgroundColor: color.teal },
  shade: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: 14, backgroundColor: c.shade },
});
