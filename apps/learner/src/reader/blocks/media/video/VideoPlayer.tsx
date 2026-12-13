import { useEffect, useRef } from 'react';
import type { PlayerProps } from './playerProps';
import { createRangeStop } from './playerRules';
import { embedFor, type PlayRange } from './videoTime';

/**
 * The player on the web (boards "Reader with media: video"): YouTube in its own embed (it may show its logo or ads), our
 * own recordings in the browser's player with its controls and captions. Plays `range` and stops once at its end.
 */
export function VideoPlayer({ grant, range, n, width, height, title, onError, onPlaying }: PlayerProps) {
  const box = { width, height, border: 0, display: 'block', backgroundColor: '#000' } as const;
  if (grant.play.kind === 'youtube')
    return (
      <iframe
        key={n}
        title={title}
        src={embedFor(grant.play.embedUrl, range, window.location.origin)}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
        style={box}
      />
    );
  return <StreamPlayer url={grant.play.url} hls={grant.play.kind === 'hls'} poster={grant.poster} range={range} n={n} title={title} style={box} onError={onError} onPlaying={onPlaying} />;
}

interface StreamProps {
  url: string;
  hls: boolean;
  poster: string | null;
  range: PlayRange;
  n: number;
  title: string;
  style: object;
  onError: () => void;
  onPlaying?: (on: boolean) => void;
}

/** HLS plays natively in Safari and recent Chrome; elsewhere it is the error path ("Couldn't load the video · Try again"). */
function StreamPlayer({ url, hls, poster, range, n, title, style, onError, onPlaying }: StreamProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const stop = useRef(createRangeStop()).current;
  // Each new request seeks to its start, plays, and arms its end; a re-render does neither.
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (hls && !v.canPlayType('application/vnd.apple.mpegurl')) return onError();
    stop.arm(range.end);
    const go = () => {
      v.currentTime = range.start;
      void v.play().catch(() => undefined);
    };
    if (v.readyState >= 1) go();
    else v.addEventListener('loadedmetadata', go, { once: true });
    return () => v.removeEventListener('loadedmetadata', go);
    // One run per request: the range belongs to request n.
  }, [n]);
  const onTime = () => {
    const v = ref.current;
    if (v && stop.tick(v.currentTime)) v.pause();
  };
  return <video ref={ref} src={url} poster={poster ?? undefined} aria-label={title} controls controlsList="nodownload" disablePictureInPicture playsInline preload="metadata" onTimeUpdate={onTime} onPlay={() => onPlaying?.(true)} onPause={() => onPlaying?.(false)} onError={onError} style={style} />;
}
