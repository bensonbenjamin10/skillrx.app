import { useEffect, useRef } from 'react';
import type { PlayerProps } from './playerProps';
import { embedFor, type PlayRange } from './videoTime';

/**
 * The player on the web (boards "Reader with media: video"): YouTube in its own embed (it may show its logo or ads), our
 * own recordings in the browser's player with its controls and captions. Plays `range` and stops at its end.
 */
export function VideoPlayer({ grant, range, n, width, height, title }: PlayerProps) {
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
        style={box}
      />
    );
  return <StreamPlayer url={grant.play.url} poster={grant.poster} range={range} n={n} title={title} style={box} />;
}

function StreamPlayer({ url, poster, range, n, title, style }: { url: string; poster: string | null; range: PlayRange; n: number; title: string; style: object }) {
  const ref = useRef<HTMLVideoElement>(null);
  const end = useRef(range.end);
  end.current = range.end;
  // Each request seeks to its start and plays; the browser may refuse autoplay, and its own play button remains.
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const go = () => {
      v.currentTime = range.start;
      void v.play().catch(() => undefined);
    };
    if (v.readyState >= 1) go();
    else v.addEventListener('loadedmetadata', go, { once: true });
    return () => v.removeEventListener('loadedmetadata', go);
    // Restarts on a new request only; range is read from that request.
  }, [n]);
  const onTime = () => {
    const v = ref.current;
    if (v && end.current !== null && v.currentTime >= end.current) {
      v.pause();
      end.current = null;
    }
  };
  return <video ref={ref} src={url} poster={poster ?? undefined} aria-label={title} controls playsInline preload="metadata" onTimeUpdate={onTime} style={style} />;
}
