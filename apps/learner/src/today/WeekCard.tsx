import type { Today } from '@skillrx/contracts';
import { color, font, level, numerals, radius, space, type } from '@skillrx/tokens';
import { Button, type LayoutClass } from '@skillrx/ui';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronDown } from './ChevronDown';
import { beganLine } from './labels';
import { allRead, dayHead, foldLabel, weekCount } from './week';
import { WeekDots } from './WeekDots';
import { type WeekActions, WeekFoot } from './WeekFoot';
import { WeekNotes } from './WeekNotes';

interface Props {
  today: Today;
  layoutClass: LayoutClass;
  onOpen: (slug: string) => void;
  onLibrary: () => void;
  actions: WeekActions;
}

/**
 * This week (ADR-0036; it took the place of the week and path cards and of the Path tab): the seven days, what is left
 * today after the session's note, the next day that holds something, the rest of the week behind one row that opens in
 * place, and Rx's one line on the finish. With the whole path read, the days and the door to the Library. Every number,
 * day and sentence is the server's.
 */
export function WeekCard({ today, layoutClass, onOpen, onLibrary, actions }: Props) {
  const [open, setOpen] = useState(false);
  const week = today.thisWeek ?? null;
  const done = today.status === 'pathDone';
  const began = beganLine(today.week.days, today.date);
  const count = week && !done ? weekCount(week) : null;
  const fold = week ? foldLabel(week.rest) : null;
  // The row that opened the days goes away: a keyboard carries on at the first note it showed.
  const shown = useRef<ComponentRef<typeof Pressable>>(null);
  const pressed = useRef(false);
  useEffect(() => {
    if (!open || !pressed.current) return;
    pressed.current = false;
    if (Platform.OS === 'web') (shown.current as unknown as { focus?: (o: { preventScroll: boolean }) => void } | null)?.focus?.({ preventScroll: true });
  }, [open]);
  // A new day folds the week again.
  useEffect(() => setOpen(false), [today.date]);
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text accessibilityRole="header" aria-level={2} style={styles.title}>This week</Text>
        {count ? <Text style={styles.count}>{count}</Text> : null}
      </View>
      <WeekDots today={today} layoutClass={layoutClass} />
      {began ? <Text style={styles.began}>{began}</Text> : null}
      {done ? (
        <View style={styles.done}>
          <Text style={styles.all}>{allRead(today.progress.topicsTotal)}</Text>
          <Button variant="link" label="Open the Library ›" accessibilityLabel="Open the Library" onPress={onLibrary} style={styles.library} />
        </View>
      ) : week ? (
        <>
          {week.today.length ? <WeekNotes head="Later today" now notes={week.today} onOpen={onOpen} /> : null}
          {week.next ? <WeekNotes head={dayHead(week.next.on, today.date)} notes={week.next.notes} onOpen={onOpen} /> : null}
          {open
            ? week.rest.map((d, i) => <WeekNotes key={d.on} ref={i === 0 ? shown : undefined} head={dayHead(d.on, today.date)} notes={d.notes} onOpen={onOpen} />)
            : fold ? (
                <Pressable accessibilityRole="button" accessibilityLabel={fold} accessibilityHint="Shows them here" accessibilityState={{ expanded: false }} onPress={() => ((pressed.current = true), setOpen(true))} style={({ pressed: p }) => [styles.fold, p && styles.pressed]}>
                  <Text style={styles.foldText}>{fold}</Text>
                  <ChevronDown tint={color.tealText} />
                </Pressable>
              ) : null}
          <WeekFoot week={week} actions={actions} />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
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
  fold: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md, borderTopWidth: 1, borderTopColor: color.border },
  foldText: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.tealText },
  pressed: { opacity: 0.7 },
});
