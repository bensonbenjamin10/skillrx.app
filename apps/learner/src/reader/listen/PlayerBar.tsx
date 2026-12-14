import { font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { useState, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import type { ListenEngine, ListenState } from './engine';
import { MicIcon } from './MicIcon';
import { leftLabel, speedLabel } from './plan';
import { PlayPauseIcon } from './PlayPauseIcon';
import { SpeedMenu } from './SpeedMenu';

interface Props {
  engine: ListenEngine;
  state: ListenState;
  onToggle: () => void;
  onSkip: (dir: -1 | 1) => void;
  onStop: () => void;
  /** Ask Rx about the sentence just read; null while it cannot (offline: Ask needs the network). */
  onAsk: (() => void) | null;
  onRate: (r: number) => void;
}

/**
 * The player (boards ListenPhone2, ListenPortrait2, ListenTablet2, ListenWeb2): the line of how far through the note,
 * then speed · −15 s · play/pause · +15 s · time left · Ask · Stop listening. On tablet and web one row at the foot of
 * the reading column; on a phone two rows across the foot of the screen. The time runs here only: the note does not
 * draw again as it does.
 */
export function PlayerBar({ engine, state, onToggle, onSkip, onStop, onAsk, onRate }: Props) {
  const t = useReaderTheme();
  const { layoutClass, contentWidth } = useReaderLayout();
  const phone = layoutClass === 'phone';
  useSyncExternalStore(engine.subscribeClock, engine.clockKey, engine.clockKey);
  const clock = engine.clock();
  const [menu, setMenu] = useState(false);
  const playing = state.phase === 'playing' || state.phase === 'loading';
  const left = leftLabel(clock.left, state.rate);
  const time = state.phase === 'paused' ? `Paused · ${left}` : left;
  const edge = { borderColor: t.floatPressed };
  const label = [styles.label, { color: t.onFloat }];

  const speed = (
    <View>
      {menu ? <SpeedMenu rate={state.rate} onPick={(r) => (onRate(r), setMenu(false))} /> : null}
      <Pressable accessibilityRole="button" accessibilityLabel={`Speed, ${state.rate} times`} accessibilityState={{ expanded: menu }} onPress={() => setMenu((o) => !o)} style={[styles.outlined, edge]}>
        <Text style={label}>{`${speedLabel(state.rate)} ⌄`}</Text>
      </Pressable>
    </View>
  );
  const transport = (
    <View style={styles.transport}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back 15 seconds" onPress={() => onSkip(-1)} style={styles.skip}>
        <Text style={label}>−15 s</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={playing ? 'Pause' : 'Play'} onPress={onToggle} style={[styles.play, { backgroundColor: t.teal }]}>
        <PlayPauseIcon playing={playing} color={t.onAccent} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Forward 15 seconds" onPress={() => onSkip(1)} style={styles.skip}>
        <Text style={label}>+15 s</Text>
      </Pressable>
    </View>
  );
  const ask = onAsk ? (
    <Pressable accessibilityRole="button" accessibilityLabel="Ask Rx about this line" onPress={onAsk} style={[styles.outlined, styles.ask, edge]}>
      <MicIcon color={t.onFloat} />
      <Text style={label}>Ask</Text>
    </Pressable>
  ) : null;
  const stop = (
    <Pressable accessibilityRole="button" accessibilityLabel="Stop listening" onPress={onStop} style={[styles.outlined, edge]}>
      <Text style={label}>Stop listening</Text>
    </Pressable>
  );
  const timeText = (
    <Text accessibilityLiveRegion="none" style={[styles.time, { color: t.onFloat }]}>
      {time}
    </Text>
  );
  const line = (
    <View style={[styles.track, { backgroundColor: t.floatLit }]}>
      <View style={[styles.track, { width: `${Math.round(clock.share * 100)}%`, backgroundColor: t.tealLine }]} />
    </View>
  );

  if (phone)
    return (
      <View accessibilityRole="toolbar" accessibilityLabel={`Listening: ${clock.section}`} style={[styles.phone, { backgroundColor: t.float }]}>
        {line}
        <View style={styles.row}>
          {speed}
          <View style={styles.flex} />
          {transport}
          <View style={styles.flex} />
          {ask}
        </View>
        <View style={styles.row}>
          {timeText}
          <View style={styles.flex} />
          {stop}
        </View>
      </View>
    );
  return (
    <View style={styles.wideSlot}>
      <View accessibilityRole="toolbar" accessibilityLabel={`Listening: ${clock.section}`} style={[styles.wide, { width: contentWidth, backgroundColor: t.float, shadowColor: t.floatShadow }]}>
        {line}
        <View style={styles.row}>
          {speed}
          {transport}
          {timeText}
          <View style={styles.flex} />
          {ask}
          {stop}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  phone: { paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: space.lg, gap: space.md, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
  wideSlot: { alignItems: 'center', paddingBottom: space.lg },
  wide: { padding: space.md, gap: space.md, borderRadius: radius.xl, shadowOpacity: 1, shadowRadius: 20, shadowOffset: { width: 0, height: 6 }, elevation: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  flex: { flex: 1 },
  transport: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  outlined: { minHeight: touchTarget, paddingHorizontal: space.md, borderWidth: 1, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  ask: { flexDirection: 'row', gap: space.sm },
  skip: { minWidth: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  play: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, fontVariant: ['tabular-nums'] },
  time: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, fontVariant: ['tabular-nums'] },
  track: { height: 3, borderRadius: 2 },
});
