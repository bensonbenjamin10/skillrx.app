import type { Block, RxPart } from '@skillrx/contracts';
import { font, radius, stage, touchTarget, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useOnline } from '../../network/useOnline';
import { CueChip } from '../blocks/media/video/CueChip';
import { VideoPlayer } from '../blocks/media/video/VideoPlayer';
import { VideoPoster } from '../blocks/media/video/VideoPoster';
import { CARD } from '../blocks/media/video/nowPlaying';
import { useVideoGrant } from '../blocks/media/video/useVideoGrant';
import { useVideoPoster } from '../blocks/media/video/useVideoPoster';
import { useClip } from '../blocks/media/video/useClip';
import { VideoEndCard } from '../blocks/media/video/VideoEndCard';
import { endLine, wholeLabel } from '../blocks/media/video/videoPart';
import { clock, type PlayRange } from '../blocks/media/video/videoTime';
import { readerQuietButtons, useReaderTheme } from '../theme';
import { RxNoteContext } from './RxNote';
import { span } from './showMe';

type Clip = Extract<RxPart, { type: 'clip' }>;
type VideoBlock = Extract<Block, { type: 'video' }>;

/**
 * A video part of Rx's answer on a phone (boards Rx2VideoPhone, Rx2States2 "Video won't play"): the note's video as a
 * card in the conversation, set to play just the part that answers; "Whole video" plays it all ("Whole clip" when the
 * block is a part of a lecture, R1-159; the player maps a YouTube part's times itself). It plays here, in the
 * sheet, on the doctor's tap, and stops when another video of the note starts or a new question is asked. A part ends
 * on our own card, as in the note, so YouTube's suggestions never show here either (review M2); its range just pauses. When it
 * cannot be loaded the card says so, and the answer's own lines say it in words.
 */
export function RxClipCard({ part, video, topic }: { part: Clip; video: VideoBlock; topic: string }) {
  const t = useReaderTheme();
  const online = useOnline();
  const [width, setWidth] = useState(0);
  const height = Math.round((width * 9) / 16);
  const poster = useVideoPoster(topic, video.video.id);
  const g = useVideoGrant(topic, video.video.id);
  const youtube = video.source.origin === 'youtube';
  const clip = useClip(topic, video.id, video.part, video.durationSec, youtube);
  const { playing, granted, stopped } = clip;
  const problem = online ? g.problem : 'offline';
  const answers: PlayRange = { start: part.from, end: part.to };

  // Only the latest tap plays; a stream that fails is said, with Try again, never played on in silence.
  const tap = useRef(0);
  const { fresh, drop, fail } = g;
  const now = useContext(RxNoteContext)?.playing;
  const me = `${CARD}${useId()}`;
  const halt = useCallback(() => {
    tap.current += 1;
    stopped();
  }, [stopped]);
  const play = useCallback(
    (range: PlayRange) => {
      const mine = ++tap.current;
      now?.claim(me, halt);
      void fresh().then((grant) => {
        if (mine !== tap.current) return;
        if (grant) granted(range, null);
        else {
          stopped();
          now?.leave(me, true);
        }
      });
    },
    [fresh, now, me, halt, granted, stopped],
  );
  const onError = useCallback(() => {
    drop();
    stopped();
    now?.leave(me, true);
    fail();
  }, [drop, fail, now, me, stopped]);
  const { onPlaying: clipPlaying } = clip;
  const onPlaying = useCallback(
    (on: boolean) => {
      clipPlaying(on);
      if (on) now?.claim(me, halt);
      else now?.leave(me);
    },
    [now, me, halt, clipPlaying],
  );
  const done = useCallback(() => {
    tap.current += 1;
    stopped();
    now?.leave(me);
  }, [stopped, now, me]);
  useEffect(() => () => now?.forget(me), [now, me]);

  const when = span(part.from, part.to);
  const whole = playing !== null && playing.range.end === null;
  const wontLoad = problem === 'failed' || problem === 'preparing';
  return (
    <View style={styles.card} onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}>
      {wontLoad ? (
        <View style={[styles.wont, { backgroundColor: t.panel, borderColor: t.border }]} accessibilityLiveRegion="polite">
          <Text style={[styles.wontTitle, { color: t.ink }]}>The video won’t load right now.</Text>
          <Text style={[styles.wontLine, { color: t.muted }]}>Here is the answer in words.</Text>
        </View>
      ) : width > 0 && video.part && clip.ended ? (
        <VideoEndCard width={width} height={height} line={endLine(video.part, video.durationSec, youtube)} onReplay={() => play({ start: 0, end: null })} onDone={done} />
      ) : width > 0 ? (
        <View style={[styles.frame, { width, height }]}>
          {playing && g.grant ? (
            <VideoPlayer grant={g.grant} range={playing.range} n={playing.n} width={width} height={height} title={part.title} onError={onError} onPlaying={onPlaying} onTime={clip.onTime} onEnd={clip.onEnd} />
          ) : (
            <VideoPoster width={width} height={height} title={part.title} durationSec={part.durationSec} poster={poster} youtube={youtube} problem={problem} part={when} range={part} onPlay={() => play(answers)} />
          )}
          {!whole && !problem ? <CueChip part={when} youtube={youtube} /> : null}
        </View>
      ) : null}
      {wontLoad ? (
        <Button variant="secondary" size="md" label="Try again" accessibilityLabel="Try the video again" onPress={() => play(answers)} colors={readerQuietButtons(t)} style={styles.again} />
      ) : (
        <View style={styles.meta}>
          <View style={styles.words}>
            <Text style={[styles.title, { color: t.ink }]}>{part.title}</Text>
            <Text style={[styles.line, { color: t.muted }]}>
              {part.chapter ? `Chapter ${part.chapter.number} · ` : ''}
              {when} of {clock(part.durationSec)}
            </Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={`Play the ${video.part ? 'whole clip' : 'whole video'}`} disabled={problem === 'offline'} onPress={() => play({ start: 0, end: null })} style={styles.whole}>
            <Text style={[styles.wholeText, { color: problem === 'offline' ? t.muted : t.tealText }]}>{wholeLabel(video.part)}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8 },
  frame: { borderRadius: radius.lg, overflow: 'hidden', backgroundColor: stage.black },
  wont: { minHeight: 96, borderWidth: 1, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 16, paddingHorizontal: 16 },
  wontTitle: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, textAlign: 'center' },
  wontLine: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, textAlign: 'center' },
  again: { alignSelf: 'flex-start' },
  // "Whole video" sits on the title's first line, however many lines the title takes (the design pass on PR 81, L5).
  meta: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  words: { flex: 1, minWidth: 0, gap: 2 },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: 20 },
  line: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: 17 },
  whole: { minHeight: touchTarget, justifyContent: 'flex-start', paddingLeft: 8 },
  wholeText: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
});
