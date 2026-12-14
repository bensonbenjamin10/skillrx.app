import { useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { stage } from '@skillrx/tokens';
import { type ComponentRef, useEffect, useMemo, useRef } from 'react';
import { Linking } from 'react-native';
import { WebView } from 'react-native-webview';
import { PLAYER_ORIGIN, type PlayerProps } from './playerProps';
import { createRangeStop, opensOutside, staysInPlayer } from './playerRules';
import { readTubeMessage, TUBE_LISTEN, TUBE_ORIGIN, TUBE_PAUSE, tubeRange, withJsApi } from './videoPart';
import { embedFor, type PlayRange } from './videoTime';

/**
 * The player on phones and tablets (boards "Reader with media: video"): YouTube in its own embed inside a WebView loaded
 * as the web app's https page (the embed refuses a page without one), our own recordings in the system player with its
 * controls, captions and full screen. Plays `range` and stops once at its end. A part (R1-159): a YouTube part's range
 * is mapped into the lecture (`hostRange`) and its page passes the embed's reports on; a clip of our own reports its time.
 */
export function VideoPlayer({ grant, range, n, width, height, title, onError, onPlaying, onTime, onEnd }: PlayerProps) {
  const part = grant.part ?? null;
  const track = part ? { onTime, onEnd } : null;
  if (grant.play.kind === 'youtube') {
    const r = tubeRange(part, range);
    return <TubePlayer embedUrl={part ? withJsApi(grant.play.embedUrl) : grant.play.embedUrl} range={r.embed} stopAt={r.stopAt} n={n} width={width} height={height} title={title} onError={onError} track={track} />;
  }
  return <StreamPlayer url={grant.play.url} range={range} n={n} width={width} height={height} title={title} onError={onError} onPlaying={onPlaying} track={track} />;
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

function StreamPlayer({ url, range, n, width, height, title, onError, onPlaying, track }: Box & { url: string; onPlaying?: (on: boolean) => void; track: Track }) {
  const player = useVideoPlayer({ uri: url }, (p) => {
    p.timeUpdateEventInterval = 0.5;
  });
  const stop = useRef(createRangeStop()).current;
  const start = useRef<number | null>(null);
  // Each new request arms its end and seeks to its start once the player can (iOS ignores a seek before it is ready).
  useEffect(() => {
    stop.arm(range.end);
    if (player.status === 'readyToPlay') {
      player.currentTime = range.start;
      player.play();
    } else start.current = range.start;
  }, [n, player]);
  useEventListener(player, 'statusChange', ({ status }) => {
    if (status === 'error') onError();
    if (status === 'readyToPlay' && start.current !== null) {
      player.currentTime = start.current;
      start.current = null;
      player.play();
    }
  });
  useEventListener(player, 'playingChange', ({ isPlaying }) => onPlaying?.(isPlaying));
  useEventListener(player, 'timeUpdate', ({ currentTime }) => {
    if (stop.tick(currentTime)) player.pause();
    track?.onTime?.(currentTime);
  });
  useEventListener(player, 'playToEnd', () => track?.onEnd?.());
  return <VideoView player={player} style={{ width, height, backgroundColor: stage.black }} accessibilityLabel={title} nativeControls fullscreenOptions={{ enable: true }} />;
}
