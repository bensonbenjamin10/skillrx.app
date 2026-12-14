import { font, stage, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ClipTrack } from './ClipTrack';
import { FootIcon, type FootIconName } from './FootIcon';
import { footTime, playLabel } from './videoFoot';

export interface FootState {
  /** Where the clip is, in its own seconds. */
  at: number;
  paused: boolean;
  muted: boolean;
  captions: boolean;
  /** The clip has a caption track to show (review M3): without one there is no captions button. */
  hasCaptions: boolean;
  /** This browser or device can show the clip full screen (review M1): without a way there is no button. */
  hasFullScreen: boolean;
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
  /** Over a playing picture the foot hides after a while untouched (review L6); hidden, it lets a tap through to the picture. */
  shown: boolean;
  /** Anything pressed on the foot keeps it showing. */
  onActive: () => void;
}

/**
 * Our own player's foot over the picture (design pass V1; boards ClipStates "Paused" and "Chapters inside the clip"): the
 * track (played in white, Rx's stretch outlined in teal), then play or pause, "0:26 / 1:08" in the clip's own time, and
 * captions, sound and full screen at the right. The same on the web and on phones and tablets.
 */
export function ClipFoot({ at, paused, muted, captions, hasCaptions, hasFullScreen, length, stretch, shown, onActive, onToggle, onSeek, onCaptions, onSound, onFullScreen }: Props) {
  const awake = (f: () => void) => () => {
    onActive();
    f();
  };
  // Captions is an on/off control: a switch (aria-checked is valid there, not on a button; review L3).
  const button = (name: FootIconName, label: string, onPress: () => void, on?: boolean) => (
    <Pressable accessibilityRole={on === undefined ? 'button' : 'switch'} accessibilityLabel={label} accessibilityState={on === undefined ? undefined : { checked: on }} onPress={awake(onPress)} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <View style={styles.face}>
        <FootIcon name={name} tint={stage.onStage} />
      </View>
    </Pressable>
  );
  return (
    <View style={[styles.foot, !shown && styles.hidden]} pointerEvents={shown ? 'box-none' : 'none'}>
      <ClipTrack
        at={at}
        length={length}
        stretch={stretch}
        onSeek={(sec) => {
          onActive();
          onSeek(sec);
        }}
      />
      <View style={styles.row}>
        {button(paused ? 'play' : 'pause', playLabel(paused), onToggle)}
        <Text style={styles.time} accessibilityElementsHidden importantForAccessibility="no">
          {footTime(at, length)}
        </Text>
        <View style={styles.gap} />
        {hasCaptions ? button('captions', 'Captions', onCaptions, captions) : null}
        {button(muted ? 'muted' : 'sound', muted ? 'Sound on' : 'Sound off', onSound)}
        {hasFullScreen ? button('fullscreen', 'Full screen', onFullScreen) : null}
      </View>
    </View>
  );
}

const FACE = 36;
const styles = StyleSheet.create({
  foot: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 8, paddingBottom: 4 },
  hidden: { opacity: 0 },
  row: { flexDirection: 'row', alignItems: 'center' },
  button: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  face: { width: FACE, height: FACE, borderRadius: FACE / 2, backgroundColor: stage.chip, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  time: { color: stage.onStage, fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, fontVariant: ['tabular-nums'], marginLeft: 4 },
  gap: { flex: 1 },
});
