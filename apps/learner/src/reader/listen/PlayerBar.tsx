import { font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { useEffect, useRef, useSyncExternalStore, type ComponentRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { ChevronIcon } from './ChevronIcon';
import { LISTEN_CHROME } from './chrome';
import type { ListenEngine, ListenState } from './engine';
import { KeyHints } from './KeyHints';
import { MicIcon } from './MicIcon';
import { leftLabel, speedLabel } from './plan';
import { PlayPauseIcon } from './PlayPauseIcon';
import { RxSays } from './RxSays';
import { SpeedMenu } from './SpeedMenu';

const WEB = Platform.OS === 'web';

interface Props {
  engine: ListenEngine;
  state: ListenState;
  /** The speed menu over the speed chip (Esc and a tap elsewhere close it). */
  menu: { open: boolean; toggle: () => void; close: () => void };
  onToggle: () => void;
  onSkip: (dir: -1 | 1) => void;
  onStop: () => void;
  /** Ask Rx about the sentence just read; null while it cannot (offline: Ask needs the network). */
  onAsk: (() => void) | null;
  onRate: (r: number) => void;
  /** Rx's line over the player (the five-minute warning, how a check went, the answer shown); null: none. */
  say?: string | null;
  /** Undo beside Rx's line ("Added to Watch later." · Undo, board ListenMedia; R1-163); null: none. */
  undo?: (() => void) | null;
  /** Rx's own voice is on (a phrase, a verdict): the bar shows pause, and pause stops Rx (UX U4). */
  talking?: boolean;
}

/** What a screen reader hears when the voice waits at a hold (review L7). */
const HELD = { check: 'Paused for a quick check. Answer it, or press play to go on.', reveal: 'Paused before what happened next. Answer the question, or press play to hear it.' } as const;

/**
 * The player (boards ListenPhone2, ListenPortrait2, ListenTablet2, ListenWeb2): the line of how far through the note,
 * then speed · −15 s · play/pause · +15 s · time left · Ask · Stop listening. On tablet and web one row at the foot of
 * the reading column, with the web's key row under it; on a phone two rows across the foot of the screen. Rx's line
 * stands under the progress line (board ListenCheckStates; UX U10), so the bar grows upward from a fixed foot. The time runs
 * here only: the note does not draw again as it does. Its slot keeps the width of "Paused · N min left", so pausing
 * never wraps or moves the row (review U6).
 */
export function PlayerBar({ engine, state, menu, onToggle, onSkip, onStop, onAsk, onRate, say, undo = null, talking = false }: Props) {
  const t = useReaderTheme();
  const { layoutClass, contentWidth, marginLeft } = useReaderLayout();
  const phone = layoutClass === 'phone';
  useSyncExternalStore(engine.subscribeClock, engine.clockKey, engine.clockKey);
  const clock = engine.clock();
  const playing = state.phase === 'playing' || state.phase === 'loading' || talking;
  const left = leftLabel(clock.left, state.rate);
  const time = playing ? left : `Paused · ${left}`;
  const edge = { borderColor: t.floatPressed };
  const label = [styles.label, { color: t.onFloat }];
  const speedRef = useRef<ComponentRef<typeof View>>(null);
  const { open, close } = menu;
  // The web: a tap anywhere but the speed chip and its menu closes the menu.
  useEffect(() => {
    if (!open || !WEB || typeof document === 'undefined') return;
    const onDown = (e: Event) => {
      const box = speedRef.current as unknown as HTMLElement | null;
      if (box && !box.contains(e.target as Node)) close();
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [open, close]);

  const speed = (
    <View ref={speedRef}>
      {open ? <SpeedMenu rate={state.rate} onPick={(r) => (onRate(r), close())} /> : null}
      <Pressable accessibilityRole="button" accessibilityLabel={`Speed, ${state.rate} times`} accessibilityState={{ expanded: open }} onPress={menu.toggle} style={[styles.outlined, styles.chip, edge]}>
        <Text style={label}>{speedLabel(state.rate)}</Text>
        <ChevronIcon color={t.onFloat} />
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
    <Pressable accessibilityRole="button" accessibilityLabel="Ask Rx about this line" onPress={onAsk} style={[styles.outlined, styles.chip, edge]}>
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
    <View style={styles.timeSlot}>
      {/* The slot's width: the paused words at today's minutes, never drawn. */}
      <Text numberOfLines={1} style={[styles.time, styles.ghost]} accessibilityElementsHidden importantForAccessibility="no">{`Paused · ${left}`}</Text>
      <Text numberOfLines={1} accessibilityLiveRegion="none" style={[styles.time, styles.timeNow, { color: t.onFloat }]}>
        {time}
      </Text>
    </View>
  );
  const held = (
    <Text accessibilityLiveRegion="polite" style={styles.unseen}>
      {state.held ? HELD[state.held.kind] : ''}
    </Text>
  );
  const rx = say ? <RxSays line={say} action={undo ? { label: 'Undo', onPress: undo } : undefined} /> : null;
  const line = (
    <View style={[LISTEN_CHROME.line, { backgroundColor: t.floatLit }]}>
      <View style={[LISTEN_CHROME.line, { width: `${Math.round(clock.share * 100)}%`, backgroundColor: t.tealLine }]} />
    </View>
  );

  if (phone)
    return (
      <View accessibilityRole="toolbar" accessibilityLabel={`Listening: ${clock.section}`} style={[styles.phone, { backgroundColor: t.float }]}>
        {held}
        {line}
        {rx}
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
    <View style={[styles.wideSlot, { marginLeft }]}>
      <View accessibilityRole="toolbar" accessibilityLabel={`Listening: ${clock.section}`} style={[styles.wide, LISTEN_CHROME.shadow, { width: contentWidth, backgroundColor: t.float, shadowColor: t.floatShadow }]}>
        {held}
        {line}
        {rx}
        <View style={styles.row}>
          {speed}
          {transport}
          {timeText}
          <View style={styles.flex} />
          {ask}
          {stop}
        </View>
      </View>
      {WEB ? (
        <View style={{ width: contentWidth }}>
          <KeyHints ask={!!onAsk} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  phone: { paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: space.lg, gap: space.md, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
  wideSlot: { alignItems: 'flex-start', paddingBottom: space.lg },
  wide: { padding: space.md, gap: space.md, borderRadius: radius.xl },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  flex: { flex: 1, minWidth: 0 },
  transport: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  outlined: { minHeight: touchTarget, paddingHorizontal: space.md, borderWidth: 1, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  chip: { flexDirection: 'row', gap: space.sm },
  skip: { minWidth: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  play: { width: LISTEN_CHROME.play, height: LISTEN_CHROME.play, borderRadius: LISTEN_CHROME.play / 2, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, fontVariant: ['tabular-nums'] },
  timeSlot: { flexShrink: 0 },
  time: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, fontVariant: ['tabular-nums'] },
  ghost: { opacity: 0 },
  timeNow: { position: 'absolute', left: 0, top: 0 },
  unseen: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
});
