import { formatMonthYear } from '@skillrx/contracts';
import { color, font, numerals, radius, space, touchTarget, type } from '@skillrx/tokens';
import { hasFinePointer, radioKeys, useOpenLayout } from '@skillrx/ui';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { monthStops, stopOf } from './months';
import { PickLabel } from './PickLabel';

const STOP = 64;
const GAP = 6;
/** The rail runs to the panel's edges, under its padding. */
const BLEED = space.xl;

interface Props {
  /** The exam date now; null while the exam's own is on its way. */
  value: string | null;
  min: string;
  max: string;
  /** The date the server suggests, and what it is ("Usual"). */
  usual: { date: string; label: string } | null;
  /** The month chosen, as a date; null: back to the suggested one. */
  onChange: (date: string | null) => void;
}

/** The exam's month on a rail she slides along: the suggested month is named, hers is in ink and in view. */
export function MonthRail({ value, min, max, usual, onChange }: Props) {
  const { panel } = useOpenLayout();
  const stops = useMemo(() => monthStops(min, max, usual?.date ?? null), [min, max, usual?.date]);
  const rail = useRef<ComponentRef<typeof ScrollView>>(null);
  const at = useRef(0);
  const room = useRef(panel.width);
  const on = value ? stopOf(value) : null;
  const index = stops.findIndex((s) => s.key === on);
  const [ends, setEnds] = useState({ first: false, last: false });
  const place = (x: number) => {
    at.current = x;
    const first = x <= 1;
    const last = x + room.current >= stops.length * (STOP + GAP) - GAP + BLEED * 2 - 1;
    setEnds((e) => (e.first === first && e.last === last ? e : { first, last }));
  };
  const show = (i: number, animated: boolean) => {
    at.current = Math.max(0, i * (STOP + GAP) + BLEED + STOP / 2 - room.current / 2);
    rail.current?.scrollTo({ x: at.current, animated });
  };
  const placed = useRef(false);
  useEffect(() => {
    if (placed.current && index >= 0) show(index, true);
  }, [index]);
  const step = (by: number) => {
    at.current = Math.max(0, at.current + by * (STOP + GAP) * 4);
    rail.current?.scrollTo({ x: at.current, animated: true });
  };
  return (
    <View>
      <PickLabel right={hasFinePointer() ? <View style={styles.steps}><Step d="M15 5l-7 7 7 7" label="Earlier months" off={ends.first} onPress={() => step(-1)} /><Step d="M9 5l7 7-7 7" label="Later months" off={ends.last} onPress={() => step(1)} /></View> : null}>
        Exam month
      </PickLabel>
      <ScrollView
        ref={rail}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={64}
        onScroll={(e) => {
          place(e.nativeEvent.contentOffset.x);
        }}
        onLayout={(e) => {
          // Hidden behind a list it has no width; shown again, the month comes back into view.
          if (!e.nativeEvent.layout.width) return;
          room.current = e.nativeEvent.layout.width;
          if (index >= 0) show(index, false);
        }}
        onContentSizeChange={() => {
          if (index >= 0) show(index, false);
          placed.current = true;
        }}
        style={styles.rail}
        contentContainerStyle={styles.stops}
        accessibilityRole="radiogroup"
        accessibilityLabel="Exam month"
      >
        {stops.map((s, i) => {
          const picked = s.key === on;
          const suggested = usual !== null && stopOf(usual.date) === s.key;
          const [name, year] = formatMonthYear(s.date).split(' ') as [string, string];
          const pick = () => onChange(suggested ? null : s.date);
          return (
            <Pressable
              key={s.key}
              accessibilityRole="radio"
              accessibilityState={{ selected: picked, checked: picked }}
              aria-checked={picked}
              accessibilityLabel={`${name} ${year}${suggested ? `, ${usual.label.toLowerCase()}` : ''}`}
              onPress={pick}
              {...radioKeys(pick, picked || (index < 0 && i === 0))}
              style={({ pressed }) => [styles.stop, picked && styles.on, pressed && styles.pressed]}
            >
              <Text style={[styles.name, picked && styles.onText]}>{name}</Text>
              <Text style={[styles.year, picked && styles.onText]}>{suggested ? usual.label : year}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function Step({ d, label, off, onPress }: { d: string; label: string; off: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: off }} disabled={off} onPress={onPress} style={({ pressed }) => [styles.step, off && styles.off, pressed && styles.pressed]}>
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden><Path d={d} stroke={color.tealText} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  steps: { flexDirection: 'row', marginVertical: -(touchTarget - type.label.line) / 2, marginRight: -space.md },
  step: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.35 },
  rail: { marginHorizontal: -BLEED, flexGrow: 0 },
  stops: { gap: GAP, paddingHorizontal: BLEED, paddingVertical: 3 },
  stop: { width: STOP, minHeight: 50, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', backgroundColor: color.stateChip },
  on: { backgroundColor: color.ink },
  pressed: { opacity: 0.8 },
  name: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.label.line, color: color.ink },
  year: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, ...numerals },
  onText: { color: color.onAccent },
});
