import { useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useMemo, useRef } from 'react';
import { Linking } from 'react-native';
import { WebView } from 'react-native-webview';
import { PLAYER_ORIGIN, type PlayerProps } from './playerProps';
import { createRangeStop, opensOutside, staysInPlayer } from './playerRules';
import { embedFor, type PlayRange } from './videoTime';

/**
 * The player on phones and tablets (boards "Reader with media: video"): YouTube in its own embed inside a WebView loaded
 * as the web app's https page (the embed refuses a page without one), our own recordings in the system player with its
 * controls, captions and full screen. Plays `range` and stops once at its end.
 */
export function VideoPlayer({ grant, range, n, width, height, title, onError, onPlaying }: PlayerProps) {
  if (grant.play.kind === 'youtube') return <TubePlayer embedUrl={grant.play.embedUrl} range={range} n={n} width={width} height={height} title={title} onError={onError} />;
  return <StreamPlayer url={grant.play.url} range={range} n={n} width={width} height={height} title={title} onError={onError} onPlaying={onPlaying} />;
}

interface Box {
  range: PlayRange;
  n: number;
  width: number;
  height: number;
  title: string;
  onError: () => void;
}

const page = (src: string, title: string): string =>
  `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;background:#000}iframe{border:0;width:100%;height:100%;vertical-align:top}</style></head><body><iframe src="${src.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" title="${title.replace(/[<>"&]/g, '')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></body></html>`;

function TubePlayer({ embedUrl, range, n, width, height, title, onError }: Box & { embedUrl: string }) {
  // The page is built once per request, so a re-render never reloads a playing video.
  const source = useMemo(() => ({ html: page(embedFor(embedUrl, range, PLAYER_ORIGIN), title), baseUrl: PLAYER_ORIGIN }), [n, embedUrl]);
  return (
    <WebView
      key={n}
      source={source}
      style={{ width, height, backgroundColor: '#000' }}
      accessibilityLabel={title}
      allowsInlineMediaPlayback
      mediaPlaybackRequiresUserAction={false}
      allowsFullscreenVideo
      setSupportMultipleWindows={false}
      scrollEnabled={false}
      onError={onError}
      // The page itself never leaves the player: YouTube's logo or a link in the player opens YouTube or the browser.
      onShouldStartLoadWithRequest={(r) => {
        if (staysInPlayer(r.url, r.isTopFrame, PLAYER_ORIGIN)) return true;
        if (opensOutside(r.url)) void Linking.openURL(r.url);
        return false;
      }}
    />
  );
}

function StreamPlayer({ url, range, n, width, height, title, onError, onPlaying }: Box & { url: string; onPlaying?: (on: boolean) => void }) {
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
  });
  return <VideoView player={player} style={{ width, height, backgroundColor: '#000' }} accessibilityLabel={title} nativeControls fullscreenOptions={{ enable: true }} />;
}
