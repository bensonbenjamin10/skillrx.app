import { font, stage, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FootIcon, type FootIconName } from './FootIcon';
import { footShare, footTime, playLabel, seekAt, stretchBand } from './videoFoot';
import { clock } from './videoTime';

export interface FootState {
  /** Where the clip is, in its own seconds. */
  at: number;
  paused: boolean;
  muted: boolean;
  captions: boolean;
}

export interface FootActions {
  onToggle: () => void;
  onSeek: (sec: number) => void;
  onCaptions: () => void;
  onSound: () => void;
  onFullScreen: () => void;
}

interface Props extends FootState, FootActions {
  /** The clip's own length: the foot never shows the file's. */
  length: number;
  /** Rx's stretch of the clip, drawn as a teal band on the track (board "Rx plays a range inside it"). */
  stretch?: { from: number; to: number } | null;
}

/**
 * Our own player's foot over the picture (design pass V1; boards ClipStates "Paused" and "Chapters inside the clip"): the
 * track (played in white, Rx's stretch outlined in teal), then play or pause, "0:26 / 1:08" in the clip's own time, and
 * captions, sound and full screen at the right. The same on the web and on phones and tablets.
 */
export function ClipFoot({ at, paused, muted, captions, length, stretch, onToggle, onSeek, onCaptions, onSound, onFullScreen }: Props) {
  const [wide, setWide] = useState(0);
  const band = stretchBand(stretch, length);
  const share = footShare(at, length);
  const button = (name: FootIconName, label: string, onPress: () => void, on?: boolean) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={on === undefined ? undefined : { checked: on }} onPress={onPress} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <View style={styles.face}>
        <FootIcon name={name} tint={stage.onStage} />
      </View>
    </Pressable>
  );
  return (
    <View style={styles.foot}>
      <Pressable
        accessibilityRole="adjustable"
        accessibilityLabel={`At ${clock(at)} of ${clock(length)}`}
        accessibilityValue={{ min: 0, max: Math.round(length), now: Math.round(at) }}
        onLayout={(e) => setWide(e.nativeEvent.layout.width)}
        onPress={(e) => wide > 0 && onSeek(seekAt(e.nativeEvent.locationX / wide, length))}
        style={styles.hit}
      >
        <View style={styles.track} pointerEvents="none">
          <View style={[styles.played, { width: `${share * 100}%` }]} />
          {band ? <View style={[styles.stretch, { left: `${band.left}%`, width: `${band.width}%` }]} /> : null}
        </View>
      </Pressable>
      <View style={styles.row}>
        {button(paused ? 'play' : 'pause', playLabel(paused), onToggle)}
        <Text style={styles.time} accessibilityElementsHidden importantForAccessibility="no">
          {footTime(at, length)}
        </Text>
        <View style={styles.gap} />
        {button('captions', 'Captions', onCaptions, captions)}
        {button(muted ? 'muted' : 'sound', muted ? 'Sound on' : 'Sound off', onSound)}
        {button('fullscreen', 'Full screen', onFullScreen)}
      </View>
    </View>
  );
}

const FACE = 36;
const styles = StyleSheet.create({
  foot: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 8, paddingBottom: 4 },
  hit: { height: 20, justifyContent: 'center', marginHorizontal: 4 },
  track: { height: 4, borderRadius: 2, backgroundColor: stage.track },
  played: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 2, backgroundColor: stage.onStage },
  stretch: { position: 'absolute', top: -2, bottom: -2, borderRadius: 4, borderWidth: 1.5, borderColor: stage.stretch },
  row: { flexDirection: 'row', alignItems: 'center' },
  button: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  face: { width: FACE, height: FACE, borderRadius: FACE / 2, backgroundColor: stage.chip, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  time: { color: stage.onStage, fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, fontVariant: ['tabular-nums'], marginLeft: 4 },
  gap: { flex: 1 },
});
