import { useEffect, useRef } from 'react';
import type { PlayerProps } from './playerProps';
import { createRangeStop } from './playerRules';
import { keyStep, playerRange, readTubeMessage, TUBE_LISTEN, withJsApi } from './videoPart';
import { embedFor, type PlayRange } from './videoTime';

/**
 * The player on the web (boards "Reader with media: video"): YouTube in its own embed (it may show its logo or ads), our
 * own recordings in the browser's player with its controls and captions. Plays `range` and stops once at its end. A part
 * (R1-159): a YouTube part's range is mapped into the lecture (`hostRange`) and its embed reports its time; a clip of
 * our own reports its time and takes ← → as 5 s.
 */
export function VideoPlayer({ grant, range, n, width, height, title, onError, onPlaying, onTime, onEnd }: PlayerProps) {
  const box = { width, height, border: 0, display: 'block', backgroundColor: '#000' } as const;
  const part = grant.part ?? null;
  if (grant.play.kind === 'youtube') {
    const src = embedFor(grant.play.embedUrl, playerRange(part, true, range), window.location.origin);
    return <TubeFrame key={n} src={part ? withJsApi(src) : src} track={!!part} title={title} style={box} onTime={onTime} onEnd={onEnd} />;
  }
  return (
    <StreamPlayer url={grant.play.url} hls={grant.play.kind === 'hls'} poster={grant.poster} range={range} n={n} title={title} style={box} onError={onError} onPlaying={onPlaying} clip={part ? grant.durationSec : null} onTime={onTime} onEnd={onEnd} />
  );
}

interface TubeProps {
  src: string;
  track: boolean;
  title: string;
  style: object;
  onTime?: (sec: number) => void;
  onEnd?: () => void;
}

/** YouTube's embed. For a part it is told we listen (the IFrame API's handshake) and its reports are read. */
function TubeFrame({ src, track, title, style, onTime, onEnd }: TubeProps) {
  const ref = useRef<HTMLIFrameElement>(null);
  const said = useRef({ onTime, onEnd });
  said.current = { onTime, onEnd };
  useEffect(() => {
    if (!track) return;
    const onMessage = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow) return;
      const m = readTubeMessage(e.data);
      if (!m) return;
      if (m.time !== null) said.current.onTime?.(m.time);
      if (m.ended) said.current.onEnd?.();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [track]);
  const listen = () => {
    if (!track) return;
    const say = () => ref.current?.contentWindow?.postMessage(TUBE_LISTEN, '*');
    say();
    // The embed can miss a word said as it loads; two more, a moment apart.
    setTimeout(say, 500);
    setTimeout(say, 1500);
  };
  return (
    <iframe
      ref={ref}
      title={title}
      src={src}
      onLoad={listen}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
      style={style}
    />
  );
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
  /** A clip's length: it reports its time, and ← → move it 5 s. Null: a whole video, as before. */
  clip: number | null;
  onTime?: (sec: number) => void;
  onEnd?: () => void;
}

/** HLS plays natively in Safari and recent Chrome; elsewhere it is the error path ("Couldn't load the video · Try again"). */
function StreamPlayer({ url, hls, poster, range, n, title, style, onError, onPlaying, clip, onTime, onEnd }: StreamProps) {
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
  const onTimeUpdate = () => {
    const v = ref.current;
    if (!v) return;
    if (stop.tick(v.currentTime)) v.pause();
    if (clip !== null) onTime?.(v.currentTime);
  };
  const onKeyDown = (e: { key: string; preventDefault: () => void }) => {
    const v = ref.current;
    const to = v && clip !== null ? keyStep(e.key, v.currentTime, clip) : null;
    if (v && to !== null) {
      e.preventDefault();
      v.currentTime = to;
    }
  };
  return (
    <video
      ref={ref}
      src={url}
      poster={poster ?? undefined}
      aria-label={title}
      controls
      controlsList="nodownload"
      disablePictureInPicture
      playsInline
      preload="metadata"
      onTimeUpdate={onTimeUpdate}
      onKeyDown={onKeyDown}
      onEnded={clip !== null ? onEnd : undefined}
      onPlay={() => onPlaying?.(true)}
      onPause={() => onPlaying?.(false)}
      onError={onError}
      style={style}
    />
  );
}
