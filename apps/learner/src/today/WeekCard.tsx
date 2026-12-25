import type { Today } from '@skillrx/contracts';
import { color, font, level, numerals, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useEffect, useState, type ComponentRef, type RefObject } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { beganLine } from './labels';
import { allRead, weekCount } from './week';
import { dayList, dayPages, openingDay } from './week/days';
import { WeekPages } from './week/WeekPages';
import { type WeekActions, WeekFoot } from './WeekFoot';
import { WeekNotes } from './WeekNotes';

interface Props {
  today: Today;
  large: boolean;
  /** Two cards side by side: the week's pages, and the day's notes with Rx's line. */
  two: boolean;
  landing: boolean;
  todayRef: RefObject<ComponentRef<typeof View> | null>;
  onOpen: (slug: string) => void;
  onLibrary: () => void;
  actions: WeekActions;
}

/**
 * This week (ADR-0036, ADR-0045): the seven days as pages, the notes of the day she picks (first what is left today,
 * or the next day that holds something), and Rx's one line on the finish. With the whole path read, the days and the
 * door to the Library. Every number, day and sentence is the server's.
 */
export function WeekCard({ today, large, two, landing, todayRef, onOpen, onLibrary, actions }: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  // A new day opens the week afresh.
  useEffect(() => setPicked(null), [today.date]);
  const week = today.thisWeek ?? null;
  const done = today.status === 'pathDone';
  const began = beganLine(today.week.days, today.date);
  const count = week && !done ? weekCount(week) : null;
  const list = done ? null : dayList(today, picked);
  const pages = (
    <>
      <View style={styles.head}>
        <Text accessibilityRole="header" aria-level={2} style={styles.title}>This week</Text>
        {count ? <Text style={styles.count}>{count}</Text> : null}
      </View>
      <WeekPages days={dayPages(today)} open={done ? null : (picked ?? openingDay(today))} large={large} landing={landing} todayRef={todayRef} onPick={done || !week ? null : setPicked} />
      {began ? <Text style={styles.began}>{began}</Text> : null}
    </>
  );
  const rest = done ? (
    <View style={styles.done}>
      <Text style={styles.all}>{allRead(today.progress.topicsTotal)}</Text>
      <Button variant="link" label="Open the Library ›" accessibilityLabel="Open the Library" onPress={onLibrary} style={styles.library} />
    </View>
  ) : week ? (
    <>
      {list ? (
        <View aria-live="polite">
          {list.read.length ? <WeekNotes head={list.head} read notes={list.read} onOpen={onOpen} /> : null}
          {list.left.length || list.none ? <WeekNotes head={list.read.length ? 'Still to read' : list.head} now={list.head === 'Later today'} notes={list.left} none={list.none} onOpen={onOpen} /> : null}
        </View>
      ) : null}
      <WeekFoot week={week} actions={actions} />
    </>
  ) : null;
  if (!two || !rest) return <View style={styles.card}>{pages}{rest}</View>;
  return (
    <View style={styles.row}>
      <View style={[styles.card, styles.pages]}>{pages}</View>
      <View style={[styles.card, styles.side]}>{rest}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'stretch', gap: space.xxl },
  pages: { flex: 62, minWidth: 0, paddingBottom: 20 },
  side: { flex: 38, minWidth: 0, paddingTop: space.xs },
  // Its last row is a link that brings its own touch height, so the foot's padding is small.
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.card, ...level.card, paddingTop: 18, paddingHorizontal: 18, paddingBottom: 6 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, marginBottom: space.md },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  count: { flexShrink: 1, textAlign: 'right', fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted, ...numerals },
  began: { marginTop: space.md, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  done: { marginTop: 14 },
  all: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  // The link pads its sides for its touch target: its words line up with the line above.
  library: { alignSelf: 'flex-start', marginLeft: -space.sm },
});
