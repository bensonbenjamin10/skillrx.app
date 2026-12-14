import { stage, touchTarget } from '@skillrx/tokens';
import { useMemo, useRef } from 'react';
import { type GestureResponderEvent, PanResponder, Platform, StyleSheet, View } from 'react-native';
import { footShare, seekAt, seekValue, shareAt, stepAt, stretchBand } from './videoFoot';

interface Props {
  at: number;
  length: number;
  stretch?: { from: number; to: number } | null;
  onSeek: (sec: number) => void;
}

const ACTIONS = [
  { name: 'increment', label: 'Forward 5 seconds' },
  { name: 'decrement', label: 'Back 5 seconds' },
];

/**
 * The foot's track (boards ClipStates "Paused", "Rx plays a range inside it"): played in white, Rx's stretch outlined in
 * teal. A slider: a tap or a drag scrubs, on the web and on phones (review H1, M4), from the pointer's page x less the
 * track's left edge, taken where the touch began (`pageX − locationX`; on the web `locationX` is the pointer's clientX less
 * the track's rect). A screen reader's swipe up or down steps 5 s; on the web the keyboard's ← → do (the box's keys), and
 * Enter does nothing. The hit area is a full touch target high, the 4 pt track drawn in its middle.
 */
export function ClipTrack({ at, length, stretch, onSeek }: Props) {
  const wide = useRef(0);
  const left = useRef(0);
  const said = useRef({ onSeek, length });
  said.current = { onSeek, length };
  const pan = useMemo(() => {
    const go = (pageX: number) => {
      const to = seekAt(shareAt(pageX, left.current, wide.current), said.current.length);
      if (to !== null) said.current.onSeek(to);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e: GestureResponderEvent) => {
        const { pageX, locationX } = e.nativeEvent;
        left.current = pageX - locationX;
        go(pageX);
      },
      onPanResponderMove: (_e, g) => go(g.moveX),
    });
  }, []);
  const band = stretchBand(stretch, length);
  const share = footShare(at, length);
  return (
    <View
      accessible
      focusable={Platform.OS === 'web'}
      accessibilityRole="adjustable"
      accessibilityLabel="Seek"
      accessibilityValue={{ min: 0, max: Math.round(length), now: Math.round(at), text: seekValue(at, length) }}
      accessibilityActions={ACTIONS}
      onAccessibilityAction={(e) => onSeek(stepAt(at, length, e.nativeEvent.actionName === 'increment' ? 1 : -1))}
      onLayout={(e) => {
        wide.current = e.nativeEvent.layout.width;
      }}
      style={styles.hit}
      {...pan.panHandlers}
    >
      <View style={styles.track} pointerEvents="none">
        <View style={[styles.played, { width: `${share * 100}%` }]} />
        {band ? <View style={[styles.stretch, { left: `${band.left}%`, width: `${band.width}%` }]} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hit: { height: touchTarget, justifyContent: 'center', marginHorizontal: 4 },
  track: { height: 4, borderRadius: 2, backgroundColor: stage.track },
  played: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 2, backgroundColor: stage.onStage },
  stretch: { position: 'absolute', top: -2, bottom: -2, borderRadius: 4, borderWidth: 1.5, borderColor: stage.stretch },
});
