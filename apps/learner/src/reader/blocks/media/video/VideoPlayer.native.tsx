import { useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useRef } from 'react';
import { Linking } from 'react-native';
import { WebView } from 'react-native-webview';
import type { ShouldStartLoadRequest } from 'react-native-webview/lib/WebViewTypes';
import { PLAYER_ORIGIN, type PlayerProps } from './playerProps';
import { embedFor, type PlayRange } from './videoTime';

/**
 * The player on phones and tablets (boards "Reader with media: video"): YouTube in its own embed inside a WebView loaded
 * as the web app's https page (the embed refuses a page without one), our own recordings in the system player with its
 * controls, captions and full screen. Plays `range` and stops at its end.
 */
export function VideoPlayer({ grant, range, n, width, height, title }: PlayerProps) {
  if (grant.play.kind === 'youtube') return <TubePlayer embedUrl={grant.play.embedUrl} range={range} n={n} width={width} height={height} title={title} />;
  return <StreamPlayer url={grant.play.url} range={range} n={n} width={width} height={height} title={title} />;
}

/**
 * The page itself never leaves the player: the embed's own frames load freely, while a tap that would take the whole
 * page elsewhere (YouTube's logo, a link in the player) opens YouTube or the browser instead.
 */
const staysInPlayer = (r: ShouldStartLoadRequest): boolean => !r.isTopFrame || r.url === 'about:blank' || r.url.startsWith(PLAYER_ORIGIN);

function TubePlayer({ embedUrl, range, n, width, height, title }: { embedUrl: string; range: PlayRange; n: number; width: number; height: number; title: string }) {
  const src = embedFor(embedUrl, range, PLAYER_ORIGIN);
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;background:#000}iframe{border:0;width:100%;height:100%;vertical-align:top}</style></head><body><iframe src="${src.replace(/"/g, '&quot;')}" title="${title.replace(/[<>"&]/g, '')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></body></html>`;
  return (
    <WebView
      key={n}
      source={{ html, baseUrl: PLAYER_ORIGIN }}
      style={{ width, height, backgroundColor: '#000' }}
      accessibilityLabel={title}
      allowsInlineMediaPlayback
      mediaPlaybackRequiresUserAction={false}
      allowsFullscreenVideo
      setSupportMultipleWindows={false}
      scrollEnabled={false}
      onShouldStartLoadWithRequest={(r) => {
        if (staysInPlayer(r)) return true;
        void Linking.openURL(r.url);
        return false;
      }}
    />
  );
}

function StreamPlayer({ url, range, n, width, height, title }: { url: string; range: PlayRange; n: number; width: number; height: number; title: string }) {
  const player = useVideoPlayer({ uri: url }, (p) => {
    p.timeUpdateEventInterval = 0.5;
  });
  const end = useRef(range.end);
  end.current = range.end;
  // Each request seeks to its start and plays.
  useEffect(() => {
    player.currentTime = range.start;
    player.play();
  }, [n, player]);
  useEventListener(player, 'timeUpdate', ({ currentTime }) => {
    if (end.current !== null && currentTime >= end.current) {
      player.pause();
      end.current = null;
    }
  });
  return <VideoView player={player} style={{ width, height, backgroundColor: '#000' }} accessibilityLabel={title} nativeControls fullscreenOptions={{ enable: true }} />;
}
