import { font, radius, type } from '@skillrx/tokens';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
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
  onPlay: () => void;
}

const WORDS: Record<GrantProblem, string> = {
  offline: 'Plays when you’re online',
  preparing: 'Still being prepared · Try again',
  failed: 'Couldn’t load the video · Try again',
};

/**
 * A video before it plays (boards "Reader with media: video"): the poster, dimmed, with the play button in its middle
 * (YouTube's red one, and its name, for a YouTube video) and the length in the corner. Offline it says it plays when
 * the device is online (board "Reader with media offline").
 */
export function VideoPoster({ width, height, title, durationSec, poster, youtube, problem, part, range, onPlay }: Props) {
  const label = problem ? `${WORDS[problem]}. ${title}, ${clock(durationSec)}` : part ? `Play ${part} of the video: ${title}` : `Play the video: ${title}, ${clock(durationSec)}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: problem === 'offline' }}
      disabled={problem === 'offline'}
      onPress={onPlay}
      style={[styles.box, { width, height }]}
    >
      {poster ? <Image source={{ uri: poster }} style={[styles.poster, { width, height }]} resizeMode="cover" accessible={false} /> : null}
      {youtube ? <Text style={styles.brand}>YouTube</Text> : null}
      <View style={styles.middle} pointerEvents="none">
        {problem ? (
          <Text style={styles.note}>{WORDS[problem]}</Text>
        ) : youtube ? (
          <View style={styles.tube}>
            <PlayIcon size={22} tint="#FFFFFF" />
          </View>
        ) : (
          <View style={styles.play}>
            <PlayIcon size={26} tint="#0F1B2D" />
          </View>
        )}
      </View>
      {range ? (
        <View style={styles.track}>
          <View style={[styles.stretch, { left: `${Math.min(100, (range.from / durationSec) * 100)}%`, width: `${Math.max(2, Math.min(100, ((range.to - range.from) / durationSec) * 100))}%` }]} />
        </View>
      ) : (
        <Text style={styles.length}>{clock(durationSec)}</Text>
      )}
    </Pressable>
  );
}

// Video sits on black in every theme: these are the boards' colours, not the reading theme's.
const styles = StyleSheet.create({
  box: { borderRadius: radius.lg, overflow: 'hidden', backgroundColor: '#000000', position: 'relative' },
  poster: { position: 'absolute', left: 0, top: 0, opacity: 0.45 },
  brand: { position: 'absolute', left: 12, top: 10, fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: '#FFFFFF' },
  middle: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  play: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  tube: { width: 68, height: 48, borderRadius: 12, backgroundColor: '#E62117', alignItems: 'center', justifyContent: 'center' },
  note: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 22, backgroundColor: 'rgba(15,27,45,0.85)', color: '#FFFFFF', fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, overflow: 'hidden' },
  track: { position: 'absolute', left: 10, right: 10, bottom: 10, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.25)' },
  stretch: { position: 'absolute', top: 0, bottom: 0, borderRadius: 2, backgroundColor: '#5FD0BE' },
  length: { position: 'absolute', right: 10, bottom: 10, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 6, overflow: 'hidden', backgroundColor: 'rgba(0,0,0,0.75)', color: '#FFFFFF', fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
});
