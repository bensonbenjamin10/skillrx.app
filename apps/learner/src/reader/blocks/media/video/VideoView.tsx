import type { Block } from '@skillrx/contracts';
import { font, touchTarget, type } from '@skillrx/tokens';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useOnline } from '../../../../network/useOnline';
import { ringOfBox } from '../../../rx/ring';
import { RxRing } from '../../../rx/RxRing';
import { useRings, useRxClip } from '../../../rx/select';
import { useReaderTheme } from '../../../theme';
import { PageRef } from '../../PageRef';
import { CueChip } from './CueChip';
import { usePictureWidth } from '../usePictureWidth';
import { VideoChapters } from './VideoChapters';
import { noteVideo } from './nowPlaying';
import { useVideoLinks } from './VideoLinks';
import { VideoPlayer } from './VideoPlayer';
import { VideoPoster } from './VideoPoster';
import { VideoTranscript } from './VideoTranscript';
import { useTranscript } from './useTranscript';
import { useVideoGrant } from './useVideoGrant';
import { useVideoPoster } from './useVideoPoster';
import { clock, type PlayRange, rangeOf } from './videoTime';

type VideoBlock = Extract<Block, { type: 'video' }>;

const FRAME_RADIUS = 14;

/**
 * A video in the note (boards "Reader with media: video" and "YouTube video"): the poster with its length, the title and
 * one meta line, the credit, the chapters and the transcript. It plays in place, 16:9 at the picture's width; a play
 * link in the text or a chapter plays its range. A YouTube video plays in YouTube's own player and says it may show ads.
 * While Rx shows a part of it (`media.playRange`), the player offers that part and says which.
 */
export function VideoView({ block, pageRef }: { block: VideoBlock; pageRef: string | null }) {
  const t = useReaderTheme();
  const links = useVideoLinks();
  const topic = links?.topic ?? '';
  const { width, shift, inset } = usePictureWidth();
  const height = Math.round((width * 9) / 16);
  const online = useOnline();
  const poster = useVideoPoster(topic, block.video.id);
  const g = useVideoGrant(topic, block.video.id);
  const transcript = useTranscript(topic, block.video.id);
  const [playing, setPlaying] = useState<{ range: PlayRange; n: number } | null>(null);
  const youtube = block.source.origin === 'youtube';
  // Offline the video says it plays when online, whatever happened before (board "Reader with media offline").
  const problem = online ? g.problem : 'offline';

  // Only the latest tap plays (two quick taps never play the earlier range), and a failed stream is asked again once.
  // One video plays in a note at a time: this one claims that as it starts, and is stopped when another does.
  const tap = useRef(0);
  const retried = useRef(false);
  const { fresh, drop, fail } = g;
  const now = links?.playing;
  const me = noteVideo(block.id);
  const halt = useCallback(() => {
    tap.current += 1;
    setPlaying(null);
  }, []);
  const play = useCallback(
    (range: PlayRange, again = false) => {
      if (!again) retried.current = false;
      const mine = ++tap.current;
      now?.claim(me, halt);
      void fresh().then((grant) => {
        if (mine !== tap.current) return;
        if (grant) setPlaying((p) => ({ range, n: (p?.n ?? 0) + 1 }));
        else {
          setPlaying(null);
          now?.leave(me, true);
        }
      });
    },
    [fresh, now, me, halt],
  );
  const onPlayerError = useCallback(() => {
    drop();
    if (!retried.current && playing) {
      retried.current = true;
      play(playing.range, true);
      return;
    }
    setPlaying(null);
    now?.leave(me, true);
    fail();
  }, [drop, fail, play, playing, now, me]);
  const onPlaying = useCallback((on: boolean) => (on ? now?.claim(me, halt) : now?.leave(me)), [now, me, halt]);
  useEffect(() => () => now?.forget(me), [now, me]);

  // A play link elsewhere in the note asks for this block by id; only links tapped after the video was drawn count.
  const request = links?.request;
  const seen = useRef(request?.n ?? 0);
  useEffect(() => {
    if (!request || request.n <= seen.current) return;
    seen.current = request.n;
    if (request.link.block === block.id) play(rangeOf(request.link, block.chapters));
  }, [request, block.id, block.chapters, play]);

  // The part Rx's answer points at (boards Rx2VideoWeb, Rx2VideoPhone): the player offers that part, says so on the
  // picture and under it, and "Whole video" plays it all. Rx never starts it: the doctor does, and the part is then
  // played as Rx's own action (`cue.onPlay`), so that Stop stops it.
  const cue = useRxClip(block.id);
  const part = cue ? `${clock(cue.from)} to ${clock(cue.to)}` : null;
  const cueChapter = cue?.chapter ? block.chapters.findIndex((c) => c.id === cue.chapter) + 1 : 0;
  const onCue = !!cue && (!playing || (playing.range.start === cue.from && playing.range.end === cue.to));

  const length = clock(block.durationSec);
  const cueLine = part ? `${cueChapter > 0 ? `Chapter ${cueChapter} · ` : ''}${part} of ${clock(block.durationSec)}` : null;
  const meta = youtube ? `${length} · ${block.source.author ? `${block.source.author} on YouTube` : 'On YouTube'} (may show ads) · ` : problem === 'offline' ? `Video · ${length}` : `Video · ${length} · captions and transcript`;
  const open = transcript.state.status === 'open' || transcript.state.status === 'loading';
  const rings = useRings(block.id);
  return (
    <View style={[styles.figure, { marginLeft: shift }]}>
      {/* The outer view is the player's box and nothing more, so Rx's ring round a whole video is not cut off. */}
      <View style={{ width, height }}>
        <View style={[styles.frame, { width, height }]}>
          {playing && g.grant ? (
            <VideoPlayer grant={g.grant} range={playing.range} n={playing.n} width={width} height={height} title={block.title} onError={onPlayerError} onPlaying={onPlaying} />
          ) : (
            <VideoPoster width={width} height={height} title={block.title} durationSec={block.durationSec} poster={poster} youtube={youtube} problem={problem} part={part} onPlay={() => (cue ? cue.onPlay() : play({ start: 0, end: null }))} />
          )}
          {onCue && part && !problem ? <CueChip part={part} youtube={youtube} /> : null}
        </View>
        <RxRing marks={rings} shape={ringOfBox(FRAME_RADIUS)} />
      </View>
      {cueLine ? (
        <View style={[styles.cueHead, { paddingHorizontal: inset }]}>
          <View style={styles.cueWords}>
            <Text style={[styles.title, { color: t.ink }]}>{block.title}</Text>
            <Text style={[styles.meta, { color: t.muted }]}>{cueLine}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Play the whole video" disabled={problem === 'offline'} onPress={() => play({ start: 0, end: null })} style={styles.whole}>
            <Text style={[styles.wholeText, { color: problem === 'offline' ? t.muted : t.tealText }]}>Whole video</Text>
          </Pressable>
        </View>
      ) : null}
      <View style={[styles.head, { paddingHorizontal: inset }]}>
        {cueLine ? null : <Text style={[styles.title, { color: t.ink }]}>{block.title}</Text>}
        <Text style={[styles.meta, { color: t.muted }]}>
          {meta}
          {youtube ? (
            <Text accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={transcript.toggle} style={[styles.inlineLink, { color: t.tealText }]}>
              Transcript ›
            </Text>
          ) : null}
          {youtube ? <PageRef label={pageRef} /> : null}
        </Text>
      </View>
      {youtube ? null : (
        <Text style={[styles.credit, { color: t.muted, paddingHorizontal: inset }]}>
          Credit: {block.source.credit}
          <PageRef label={pageRef} />
        </Text>
      )}
      <VideoChapters chapters={block.chapters} inset={inset} disabled={problem === 'offline'} onPlay={(c) => play({ start: c.from, end: null })} />
      <VideoTranscript state={transcript.state} toggle={transcript.toggle} inset={inset} link={!youtube} />
    </View>
  );
}

const styles = StyleSheet.create({
  figure: { gap: 8 },
  frame: { borderRadius: FRAME_RADIUS, overflow: 'hidden', backgroundColor: '#000000' },
  head: { gap: 2 },
  cueHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cueWords: { flex: 1, minWidth: 0, gap: 2 },
  whole: { minHeight: touchTarget, justifyContent: 'center', paddingLeft: 8 },
  wholeText: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: 22 },
  meta: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: 20 },
  inlineLink: { fontFamily: font.uiSemibold },
  credit: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
