import { font, radius, stage, type } from '@skillrx/tokens';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { PlayIcon } from './PlayIcon';
import type { GrantProblem } from './useVideoGrant';
import { clock } from './videoTime';

interface Props {
  width: number;
  height: number;
  title: string;
  durationSec: number;
  poster: string | null;
  youtube: boolean;
  /** Why it cannot play now, said over the poster; tapping it tries again unless the device is offline. */
  problem: GrantProblem | null;
  /** The part that plays, when it is not the whole video ("0:42 to 1:30"): said to a screen reader. */
  part?: string | null;
  /** That part as a stretch of the whole video, drawn along the foot in place of the length (board Rx2VideoPhone). */
  range?: { from: number; to: number } | null;
  /** A part of a lecture (R1-159): its own words when it cannot play; offline the row under the poster says so instead. */
  clip?: boolean;
  /** Said in the corner in place of the length (a YouTube part: "Plays 12:40 to 13:48"). */
  badge?: string;
  /**
   * A part of 2 minutes or more that she left part-way: "Start again" and "Resume 1:20" sit in a row under the poster
   * (ResumeChoice), so the poster is a picture then, with no play button and nothing to tap (review H1, U4).
   */
  resting?: boolean;
  /** Play was tapped and the video is on its way (board ClipStates "Loading"): a spinner in place of the play button. */
  waiting?: boolean;
  onPlay: () => void;
}

const WORDS: Record<GrantProblem, string> = {
  offline: 'Plays when you’re online',
  preparing: 'Still being prepared · Try again',
  update: 'Update the app to play this clip.',
  failed: 'Couldn’t load the video · Try again',
};
/** A part's own words (board ClipStates "Can't play"); offline it is the row under the poster that speaks. */
const CLIP_WORDS: Record<GrantProblem, string> = { ...WORDS, offline: 'Offline. Plays when you’re online.', failed: 'This clip won’t play right now.' };

/**
 * A video before it plays (boards "Reader with media: video"): the poster, dimmed, with the play button in its middle
 * (YouTube's red one, and its name, for a YouTube video) and the length in the corner. Offline it says it plays when
 * the device is online (board "Reader with media offline").
 */
export function VideoPoster({ width, height, title, durationSec, poster, youtube, problem, part, range, clip, badge, resting, waiting, onPlay }: Props) {
  const words = clip ? CLIP_WORDS : WORDS;
  const offers = !!resting && !problem;
  // A whole video's words keep their full stop before the title (review L1); a clip's own words end with one already.
  const said = (w: string) => (/[.!?]$/.test(w) ? w : `${w}.`);
  const label = offers
    ? `${title}, ${badge ?? clock(durationSec)}. Start again or resume, below.`
    : problem
      ? `${said(words[problem])} ${title}, ${clock(durationSec)}`
      : part
        ? `Play ${part} of the video: ${title}`
        : `Play the video: ${title}, ${clock(durationSec)}`;
  const still = problem === 'offline' || problem === 'update';
  return (
    <Pressable
      accessibilityRole={offers ? 'image' : 'button'}
      accessibilityLabel={label}
      accessibilityState={offers ? undefined : { disabled: still, busy: !!waiting }}
      disabled={still || offers || !!waiting}
      onPress={onPlay}
      style={[styles.box, { width, height }]}
    >
      {poster ? <Image source={{ uri: poster }} style={[styles.poster, { width, height }]} resizeMode="cover" accessible={false} /> : null}
      {youtube ? <Text style={styles.brand}>YouTube</Text> : null}
      <View style={styles.middle} pointerEvents="none">
        {waiting && !problem ? (
          <ActivityIndicator color={stage.onStage} accessibilityLabel="Loading the video" />
        ) : offers || (clip && problem === 'offline') ? null : problem && clip && problem === 'failed' ? (
          <View style={styles.cant}>
            <Text style={styles.cantWords}>{words.failed}</Text>
            <Text style={styles.again}>Try again</Text>
          </View>
        ) : problem ? (
          <Text style={styles.note}>{words[problem]}</Text>
        ) : youtube ? (
          <View style={styles.tube}>
            <PlayIcon size={22} tint={stage.onStage} />
          </View>
        ) : (
          <View style={styles.play}>
            <PlayIcon size={26} tint={stage.ink} />
          </View>
        )}
      </View>
      {waiting && !problem ? null : range ? (
        <View style={styles.track}>
          <View style={[styles.stretch, { left: `${Math.min(100, (range.from / durationSec) * 100)}%`, width: `${Math.max(2, Math.min(100, ((range.to - range.from) / durationSec) * 100))}%` }]} />
        </View>
      ) : (
        <Text style={styles.length}>{badge ?? clock(durationSec)}</Text>
      )}
    </Pressable>
  );
}

// Video sits on black in every theme: the boards' stage colours (tokens `stage`), not the reading theme's.
const styles = StyleSheet.create({
  box: { borderRadius: radius.lg, overflow: 'hidden', backgroundColor: stage.black, position: 'relative' },
  poster: { position: 'absolute', left: 0, top: 0, opacity: 0.45 },
  brand: { position: 'absolute', left: 12, top: 10, fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: stage.onStage },
  middle: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  play: { width: 64, height: 64, borderRadius: 32, backgroundColor: stage.playFace, alignItems: 'center', justifyContent: 'center' },
  tube: { width: 68, height: 48, borderRadius: 12, backgroundColor: stage.youtube, alignItems: 'center', justifyContent: 'center' },
  note: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 22, backgroundColor: stage.plate, color: stage.onStage, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, overflow: 'hidden' },
  cant: { alignItems: 'center', gap: 10 },
  cantWords: { color: stage.onStage, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, textAlign: 'center' },
  again: { paddingVertical: 8, paddingHorizontal: 18, borderRadius: radius.md, overflow: 'hidden', backgroundColor: stage.onStage, color: stage.ink, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  track: { position: 'absolute', left: 10, right: 10, bottom: 10, height: 4, borderRadius: 2, backgroundColor: stage.track },
  stretch: { position: 'absolute', top: 0, bottom: 0, borderRadius: 2, backgroundColor: stage.stretch },
  length: { position: 'absolute', right: 10, bottom: 10, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 6, overflow: 'hidden', backgroundColor: stage.badge, color: stage.onStage, fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
});
