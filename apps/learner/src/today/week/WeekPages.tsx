import { color, font, openNotes, type } from '@skillrx/tokens';
import type { ComponentRef, ReactNode, RefObject } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { JoinPulse } from '../JoinPulse';
import { type DayPage, daySaid } from './days';

interface Props {
  days: readonly DayPage[];
  /** The day whose notes are listed under the week; null: none in this week. */
  open: string | null;
  large: boolean;
  /** Today's page is on its way from the note she just finished: its tick waits for it. */
  landing: boolean;
  /** Today's page, for the page that lands on it. */
  todayRef: RefObject<ComponentRef<typeof View> | null>;
  /** Null where no list stands under the week (the whole path read, nothing published): the days are then not buttons. */
  onPick: ((date: string) => void) | null;
}

const LINES = [0, 1, 2, 3] as const;

/**
 * The week's seven days as small pages (ADR-0045): read ones on paper, their first line marked, with a tick on each day
 * she studied; today standing a little higher; a dashed outline on a day set off or before the path began. A tap
 * lists the day's notes under them.
 */
export function WeekPages({ days, open, large, landing, todayRef, onPick }: Props) {
  return (
    <View style={[styles.row, large && styles.rowLarge]}>
      {days.map((d) => {
        const studied = d.studied && !(d.today && landing);
        return (
          <Day key={d.date} said={daySaid(d)} open={d.date === open} onPick={onPick ? () => onPick(d.date) : null}>
            <Text numberOfLines={1} style={[styles.name, d.today && styles.nameToday]}>{d.name}</Text>
            <JoinPulse active={d.today && studied}>
              {(tick) => (
                <View style={[styles.ring, d.date === open && styles.ringOpen, d.today && styles.up]}>
                  <View ref={d.today ? todayRef : undefined} collapsable={false} style={[styles.page, large && styles.pageLarge, studied ? styles.read : d.empty ? styles.empty : null, d.today && styles.now]}>
                    {d.empty ? null : LINES.map((i) => <View key={i} style={[styles.line, studied && styles.lineRead, studied && i === 0 && styles.marked]} />)}
                  </View>
                  {studied ? (
                    <Animated.View style={[styles.tick, { opacity: d.today ? tick : 1 }]}>
                      <Svg width={12} height={12} viewBox="0 0 24 24"><Path d="M5 12.5l4.6 4.5L19 7.5" stroke={color.onAccent} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
                    </Animated.View>
                  ) : null}
                </View>
              )}
            </JoinPulse>
          </Day>
        );
      })}
    </View>
  );
}

function Day({ said, open, onPick, children }: { said: string; open: boolean; onPick: (() => void) | null; children: ReactNode }) {
  if (!onPick) return <View accessible role="img" accessibilityLabel={said} style={styles.day}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={said} accessibilityHint="Lists its notes below" accessibilityState={{ selected: open }} aria-pressed={open} onPress={onPick} style={({ pressed }) => [styles.day, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 2 },
  rowLarge: { paddingTop: 4 },
  day: { flex: 1, minWidth: 0, minHeight: 74, alignItems: 'center', gap: 7 },
  pressed: { opacity: 0.7 },
  name: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  nameToday: { fontFamily: font.uiSemibold, color: color.ink },
  ring: { padding: 1, borderRadius: 9, borderWidth: 2, borderColor: 'transparent' },
  ringOpen: { borderColor: openNotes.badge },
  up: { transform: [{ translateY: -3 }] },
  page: { width: 34, height: 46, borderRadius: 6, paddingTop: 8, paddingHorizontal: 6, gap: 5, backgroundColor: color.surface, borderWidth: 1.5, borderColor: color.control },
  pageLarge: { width: 62, height: 82, borderRadius: 8, paddingTop: 13, paddingHorizontal: 10, gap: 8 },
  read: { backgroundColor: openNotes.tile, borderColor: openNotes.sand },
  empty: { backgroundColor: 'transparent', borderStyle: 'dashed' },
  now: { borderWidth: 2, borderColor: color.ink },
  line: { height: 3, borderRadius: 2, backgroundColor: color.line },
  lineRead: { backgroundColor: openNotes.sand },
  marked: { backgroundColor: openNotes.badge },
  tick: { position: 'absolute', right: -5, bottom: -5, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: color.ink, borderWidth: 1.5, borderColor: color.surface },
});
