import { useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { stage } from '@skillrx/tokens';
import { type ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { ClipFoot, type FootState } from './ClipFoot';
import { atEnd, clipLength, leavesRange } from './videoFoot';
import { useFootShown } from './useFootShown';
import { WebView } from 'react-native-webview';
import { PLAYER_ORIGIN, type PlayerProps } from './playerProps';
import { createRangeStop, opensOutside, staysInPlayer } from './playerRules';
import { readTubeMessage, TUBE_LISTEN, TUBE_ORIGIN, TUBE_PAUSE, tubeRange, withJsApi } from './videoPart';
import { embedFor, type PlayRange } from './videoTime';

/**
 * The player on phones and tablets (boards "Reader with media: video"): YouTube in its own embed inside a WebView loaded
 * as the web app's https page (the embed refuses a page without one), our own recordings in the system player under our
 * own foot (play, the clip's time, captions, sound, full screen; design pass V1). Plays `range` and stops once at its end. A part (R1-159): a YouTube part's range
 * is mapped into the lecture (`hostRange`) and its page passes the embed's reports on; a clip of our own reports its time.
 */
export function VideoPlayer({ grant, range, n, width, height, title, length, stretch, onError, onPlaying, onTime, onEnd, onDone, onLeaveRange }: PlayerProps) {
  const part = grant.part ?? null;
  const track = part ? { onTime, onEnd } : null;
  if (grant.play.kind === 'youtube') {
    const r = tubeRange(part, range);
    return <TubePlayer embedUrl={part ? withJsApi(grant.play.embedUrl) : grant.play.embedUrl} range={r.embed} stopAt={r.stopAt} n={n} width={width} height={height} title={title} onError={onError} track={track} />;
  }
  return <StreamPlayer url={grant.play.url} range={range} n={n} width={width} height={height} title={title} onError={onError} onPlaying={onPlaying} track={track} onDone={onDone} length={length ?? clipLength(part, grant.durationSec)} stretch={stretch ?? null} onLeaveRange={onLeaveRange} />;
}

/** A part's player reports its time and its end; a whole video's is not asked (null). */
type Track = { onTime?: (sec: number) => void; onEnd?: () => void } | null;

interface Box {
  range: PlayRange;
  n: number;
  width: number;
  height: number;
  title: string;
  onError: () => void;
}

const page = (src: string, title: string, track: boolean): string =>
  `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;background:${stage.black}}iframe{border:0;width:100%;height:100%;vertical-align:top}</style></head><body><iframe src="${src.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" title="${title.replace(/[<>"&]/g, '')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>${track ? BRIDGE : ''}</body></html>`;

/**
 * A part's page tells the embed it listens (the IFrame API's handshake, said three times as the embed can miss it while
 * loading) and passes what the embed reports on to the app. It hears only YouTube's own frame and origin, and speaks
 * only to that origin (review L2).
 */
const BRIDGE = `<script>(function(){var o=${JSON.stringify(TUBE_ORIGIN)};var f=document.querySelector('iframe');var say=function(){f.contentWindow&&f.contentWindow.postMessage(${JSON.stringify(TUBE_LISTEN)},o)};f.addEventListener('load',function(){say();setTimeout(say,500);setTimeout(say,1500)});window.addEventListener('message',function(e){if(e.source!==f.contentWindow||e.origin!==o||!window.ReactNativeWebView)return;window.ReactNativeWebView.postMessage(typeof e.data==='string'?e.data:JSON.stringify(e.data))})})();</script>`;

/** Run in the page by the app at a range's end: the embed pauses (it ends only at the part's end, review L4). */
const PAUSE = `(function(){var f=document.querySelector('iframe');f&&f.contentWindow&&f.contentWindow.postMessage(${JSON.stringify(TUBE_PAUSE)},${JSON.stringify(TUBE_ORIGIN)})})();true;`;

function TubePlayer({ embedUrl, range, stopAt, n, width, height, title, onError, track }: Box & { embedUrl: string; stopAt: number | null; track: Track }) {
  // The page is built once per request, so a re-render never reloads a playing video.
  const tracked = track !== null;
  const view = useRef<ComponentRef<typeof WebView>>(null);
  const stop = useRef(createRangeStop()).current;
  useEffect(() => stop.arm(stopAt), [n]);
  const source = useMemo(() => ({ html: page(embedFor(embedUrl, range, PLAYER_ORIGIN), title, tracked), baseUrl: PLAYER_ORIGIN }), [n, embedUrl]);
  return (
    <WebView
      ref={view}
      key={n}
      source={source}
      style={{ width, height, backgroundColor: stage.black }}
      accessibilityLabel={title}
      allowsInlineMediaPlayback
      mediaPlaybackRequiresUserAction={false}
      allowsFullscreenVideo
      setSupportMultipleWindows={false}
      scrollEnabled={false}
      onError={onError}
      onMessage={(e) => {
        const m = track ? readTubeMessage(e.nativeEvent.data) : null;
        if (m?.time != null) {
          if (stop.tick(m.time)) view.current?.injectJavaScript(PAUSE);
          track?.onTime?.(m.time);
        }
        if (m?.ended) track?.onEnd?.();
      }}
      // The page itself never leaves the player: YouTube's logo or a link in the player opens YouTube or the browser.
      onShouldStartLoadWithRequest={(r) => {
        if (staysInPlayer(r.url, r.isTopFrame, PLAYER_ORIGIN)) return true;
        if (opensOutside(r.url)) void Linking.openURL(r.url);
        return false;
      }}
    />
  );
}

interface Stream extends Box {
  url: string;
  onPlaying?: (on: boolean) => void;
  track: Track;
  /** A whole video played to its end (a part's end is `track.onEnd`). */
  onDone?: () => void;
  length: number;
  stretch: { from: number; to: number } | null;
  onLeaveRange?: () => void;
}

/**
 * Our own recording in the system player, with OUR foot over it (design pass V1), never the system's controls or the
 * file's time. Full screen is the system's own presentation, with the system's controls (review M1, accepted): the view
 * turns its native controls on before it enters (iOS copies that setting into full screen; Android shows its own anyway)
 * and off again when it leaves; our foot steps aside meanwhile. A failed entry puts everything back and never throws.
 */
function StreamPlayer({ url, range, n, width, height, title, onError, onPlaying, track, onDone, length, stretch, onLeaveRange }: Stream) {
  const player = useVideoPlayer({ uri: url }, (p) => {
    p.timeUpdateEventInterval = 0.5;
  });
  const view = useRef<ComponentRef<typeof VideoView>>(null);
  const stop = useRef(createRangeStop()).current;
  const start = useRef<number | null>(null);
  const [full, setFull] = useState(false);
  const [foot, setFoot] = useState<FootState>({ at: range.start, paused: true, muted: false, captions: false, hasCaptions: false, hasFullScreen: true });
  const put = (p: Partial<FootState>) => setFoot((f) => ({ ...f, ...p }));
  const { shown, poke } = useFootShown(foot.paused);
  // Each new request arms its end and seeks to its start once the player can (iOS ignores a seek before it is ready).
  useEffect(() => {
    stop.arm(range.end);
    put({ at: range.start });
    if (player.status === 'readyToPlay') {
      player.currentTime = range.start;
      player.play();
    } else start.current = range.start;
  }, [n, player]);
  // Full screen is entered once the native controls are on (the frame after they were asked for).
  useEffect(() => {
    if (!full) return;
    const id = requestAnimationFrame(() => {
      const v = view.current;
      if (!v) return setFull(false);
      v.enterFullscreen().catch(() => setFull(false));
    });
    return () => cancelAnimationFrame(id);
  }, [full]);
  useEventListener(player, 'statusChange', ({ status }) => {
    if (status === 'error') onError();
    if (status === 'readyToPlay') put({ hasCaptions: player.availableSubtitleTracks.length > 0 });
    if (status === 'readyToPlay' && start.current !== null) {
      player.currentTime = start.current;
      start.current = null;
      player.play();
    }
  });
  useEventListener(player, 'playingChange', ({ isPlaying }) => {
    put({ paused: !isPlaying });
    onPlaying?.(isPlaying);
  });
  useEventListener(player, 'mutedChange', ({ muted }) => put({ muted }));
  // The captions button shows only while the clip has a subtitle track (review M3).
  useEventListener(player, 'availableSubtitleTracksChange', ({ availableSubtitleTracks }) => put({ hasCaptions: availableSubtitleTracks.length > 0 }));
  useEventListener(player, 'subtitleTrackChange', ({ subtitleTrack }) => put({ captions: subtitleTrack !== null }));
  useEventListener(player, 'timeUpdate', ({ currentTime }) => {
    if (stop.tick(currentTime)) player.pause();
    put({ at: currentTime });
    track?.onTime?.(currentTime);
  });
  useEventListener(player, 'playToEnd', () => (track ? track.onEnd?.() : onDone?.()));
  const act = {
    onToggle: () => {
      if (player.playing) return player.pause();
      // AVPlayer and ExoPlayer stay at the end without a seek: Play there starts again from 0 (review M2).
      if (atEnd(player.currentTime, player.duration)) {
        player.currentTime = 0;
        put({ at: 0 });
      }
      player.play();
    },
    onSeek: (sec: number) => {
      player.currentTime = sec;
      put({ at: sec });
      // Scrubbed out of the range being played: it no longer stops there, and Rx's chip and stretch go (review L1).
      if (leavesRange(sec, range)) {
        stop.arm(null);
        onLeaveRange?.();
      }
    },
    onCaptions: () => {
      player.subtitleTrack = player.subtitleTrack ? null : (player.availableSubtitleTracks[0] ?? null);
    },
    onSound: () => {
      player.muted = !player.muted;
    },
    onFullScreen: () => setFull(true),
  };
  return (
    <View style={{ width, height, backgroundColor: stage.black }}>
      <VideoView
        ref={view}
        player={player}
        style={{ width, height }}
        accessibilityLabel={title}
        nativeControls={full}
        fullscreenOptions={{ enable: true }}
        onFullscreenExit={() => setFull(false)}
      />
      {/* A tap on the picture brings a hidden foot back (and keeps a shown one up). */}
      <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={poke} />
      {full ? null : <ClipFoot {...foot} {...act} length={length} stretch={stretch} shown={shown} onActive={poke} />}
    </View>
  );
}
