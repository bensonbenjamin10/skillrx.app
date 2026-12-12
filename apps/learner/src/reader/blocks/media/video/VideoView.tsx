import type { Block } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../../theme';
import { PageRef } from '../../PageRef';
import { usePictureWidth } from '../usePictureWidth';
import { VideoChapters } from './VideoChapters';
import { useVideoLinks } from './VideoLinks';
import { VideoPlayer } from './VideoPlayer';
import { VideoPoster } from './VideoPoster';
import { VideoTranscript } from './VideoTranscript';
import { useTranscript } from './useTranscript';
import { useVideoGrant } from './useVideoGrant';
import { clock, type PlayRange, rangeOf } from './videoTime';

type VideoBlock = Extract<Block, { type: 'video' }>;

/**
 * A video in the note (boards "Reader with media: video" and "YouTube video"): the poster with its length, the title and
 * one meta line, the credit, the chapters and the transcript. It plays in place, 16:9 at the picture's width; a play
 * link in the text or a chapter plays its range. A YouTube video plays in YouTube's own player and says it may show ads.
 */
export function VideoView({ block, pageRef }: { block: VideoBlock; pageRef: string | null }) {
  const t = useReaderTheme();
  const links = useVideoLinks();
  const topic = links?.topic ?? '';
  const { width, shift, inset } = usePictureWidth();
  const height = Math.round((width * 9) / 16);
  const { grant, problem, fresh, retry } = useVideoGrant(topic, block.video.id);
  const transcript = useTranscript(topic, block.video.id);
  const [playing, setPlaying] = useState<{ range: PlayRange; n: number } | null>(null);
  const youtube = block.source.origin === 'youtube';

  const play = useCallback(
    (range: PlayRange) => {
      void fresh().then((g) => g && setPlaying((p) => ({ range, n: (p?.n ?? 0) + 1 })));
    },
    [fresh],
  );
  // A play link elsewhere in the note asks for this block by id.
  const request = links?.request;
  useEffect(() => {
    if (request && request.link.block === block.id) play(rangeOf(request.link, block.chapters));
  }, [request, block.id, block.chapters, play]);

  const length = clock(block.durationSec);
  const meta = youtube ? `${length} · ${block.source.author ? `${block.source.author} on YouTube` : 'On YouTube'} (may show ads) · ` : problem === 'offline' ? `Video · ${length}` : `Video · ${length} · captions and transcript`;
  return (
    <View style={[styles.figure, { marginLeft: shift }]}>
      <View style={[styles.frame, { width, height }]}>
        {playing && grant ? (
          <VideoPlayer grant={grant} range={playing.range} n={playing.n} width={width} height={height} title={block.title} />
        ) : (
          <VideoPoster
            width={width}
            height={height}
            title={block.title}
            durationSec={block.durationSec}
            poster={grant?.poster ?? null}
            youtube={youtube}
            problem={problem}
            onPlay={() => play({ start: 0, end: null })}
            onRetry={retry}
          />
        )}
      </View>
      <View style={[styles.head, { paddingHorizontal: inset }]}>
        <Text style={[styles.title, { color: t.ink }]}>{block.title}</Text>
        <Text style={[styles.meta, { color: t.muted }]}>
          {meta}
          {youtube ? (
            <Text accessibilityRole="button" onPress={transcript.toggle} style={[styles.inlineLink, { color: t.tealText }]}>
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
  frame: { borderRadius: 14, overflow: 'hidden', backgroundColor: '#000000' },
  head: { gap: 2 },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: 22 },
  meta: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: 20 },
  inlineLink: { fontFamily: font.uiSemibold },
  credit: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
