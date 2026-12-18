import { useEffect, useRef, useState } from 'react';
import { ClipFoot, type FootState } from './ClipFoot';
import { atEnd, clipLength, leavesRange } from './videoFoot';
import { useFootShown } from './useFootShown';
import { canFullScreen, type FullDoc, type FullVideo, toggleFullScreen } from './webFullScreen';
import type { PlayerProps } from './playerProps';
import { createRangeStop } from './playerRules';
import { stage } from '@skillrx/tokens';
import { clipKey, fromTube, keyStep, readTubeMessage, TUBE_LISTEN, TUBE_ORIGIN, TUBE_PAUSE, tubeRange, withJsApi } from './videoPart';
import { embedFor, type PlayRange } from './videoTime';

/**
 * The player on the web (boards "Reader with media: video"): YouTube in its own embed (it may show its logo or ads), our
 * own recordings in the browser's video element under our own foot (design pass V1). Plays `range` and stops once at its end. A part
 * (R1-159): a YouTube part's range is mapped into the lecture (`hostRange`) and its embed reports its time; a clip of
 * our own reports its time and takes ← → as 5 s.
 */
export function VideoPlayer({ grant, range, n, width, height, title, length, stretch, onError, onPlaying, onTime, onEnd, onDone, onTranscript, onLeaveRange }: PlayerProps) {
  const box = { width, height, border: 0, display: 'block', backgroundColor: stage.black } as const;
  const part = grant.part ?? null;
  if (grant.play.kind === 'youtube') {
    const r = tubeRange(part, range);
    const src = embedFor(grant.play.embedUrl, r.embed, window.location.origin);
    return <TubeFrame key={n} src={part ? withJsApi(src) : src} track={!!part} stopAt={r.stopAt} title={title} style={box} onTime={onTime} onEnd={onEnd} />;
  }
  return (
    <StreamPlayer url={grant.play.url} hls={grant.play.kind === 'hls'} poster={grant.poster} range={range} n={n} title={title} style={box} onError={onError} onPlaying={onPlaying} clip={!!part} length={length ?? clipLength(part, grant.durationSec)} stretch={stretch ?? null} onTime={onTime} onEnd={onEnd} onDone={onDone} onTranscript={onTranscript} onLeaveRange={onLeaveRange} />
  );
}

interface TubeProps {
  src: string;
  track: boolean;
  /** Where a link's or Rx's range ends, in the lecture's seconds: the embed is paused there (it ends only at the part's end). */
  stopAt: number | null;
  title: string;
  style: object;
  onTime?: (sec: number) => void;
  onEnd?: () => void;
}

/**
 * YouTube's embed. For a part it is told we listen (the IFrame API's handshake) and its reports are read; only YouTube's
 * own frame and origin are heard or spoken to (review L2). A range that ends before the part is paused at its end.
 */
function TubeFrame({ src, track, stopAt, title, style, onTime, onEnd }: TubeProps) {
  const ref = useRef<HTMLIFrameElement>(null);
  const said = useRef({ onTime, onEnd });
  said.current = { onTime, onEnd };
  const stop = useRef(createRangeStop()).current;
  useEffect(() => {
    if (!track) return;
    stop.arm(stopAt);
    const onMessage = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow || !fromTube(e.origin)) return;
      const m = readTubeMessage(e.data);
      if (!m) return;
      if (m.time !== null) {
        if (stop.tick(m.time)) ref.current?.contentWindow?.postMessage(TUBE_PAUSE, TUBE_ORIGIN);
        said.current.onTime?.(m.time);
      }
      if (m.ended) said.current.onEnd?.();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
    // One run per embed: the frame is keyed by its request, so its stop belongs to it.
  }, [track]);
  const listen = () => {
    if (!track) return;
    const say = () => ref.current?.contentWindow?.postMessage(TUBE_LISTEN, TUBE_ORIGIN);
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
  /** A part (R1-159): it reports its time. Null: a whole video, which is not asked. */
  clip: boolean;
  /** The clip's own length, as its foot shows it; never the file's. */
  length: number;
  stretch: { from: number; to: number } | null;
  onTime?: (sec: number) => void;
  onEnd?: () => void;
  onDone?: () => void;
  onTranscript?: () => void;
  onLeaveRange?: () => void;
}

/**
 * Our own recording in the browser's video element, with OUR foot over it (design pass V1; boards ClipStates "Paused",
 * "Chapters"), never the browser's controls or the file's time. HLS plays natively in Safari and recent Chrome; elsewhere
 * it is the error path ("Couldn't load the video · Try again"). The box takes the keys (board ClipWeb's hint row).
 */
function StreamPlayer({ url, hls, poster, range, n, title, style, onError, onPlaying, clip, length, stretch, onTime, onEnd, onDone, onTranscript, onLeaveRange }: StreamProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const stop = useRef(createRangeStop()).current;
  const [foot, setFoot] = useState<FootState>({ at: range.start, paused: true, muted: false, captions: false, hasCaptions: false, hasFullScreen: false });
  const put = (p: Partial<FootState>) => setFoot((f) => ({ ...f, ...p }));
  const { shown, poke } = useFootShown(foot.paused);
  // Each new request seeks to its start, plays, and arms its end; a re-render does neither.
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (hls && !v.canPlayType('application/vnd.apple.mpegurl')) return onError();
    stop.arm(range.end);
    put({ at: range.start });
    const go = () => {
      v.currentTime = range.start;
      void v.play().catch(() => undefined);
    };
    if (v.readyState >= 1) go();
    else v.addEventListener('loadedmetadata', go, { once: true });
    return () => v.removeEventListener('loadedmetadata', go);
    // One run per request: the range belongs to request n.
  }, [n]);
  // The captions button shows only while the clip has a track (an HLS stream's, in Safari), and follows the browser's
  // own menu too (review M3). Full screen shows only where the browser has a way (review M1).
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    put({ hasFullScreen: canFullScreen(document as unknown as FullDoc, box.current, v as FullVideo) });
    const tracks = v.textTracks;
    const read = () => {
      const all = Array.from(tracks).filter((t) => t.kind === 'captions' || t.kind === 'subtitles');
      put({ hasCaptions: all.length > 0, captions: all.some((t) => t.mode === 'showing') });
    };
    read();
    tracks.addEventListener('addtrack', read);
    tracks.addEventListener('removetrack', read);
    tracks.addEventListener('change', read);
    return () => {
      tracks.removeEventListener('addtrack', read);
      tracks.removeEventListener('removetrack', read);
      tracks.removeEventListener('change', read);
    };
  }, []);
  const onTimeUpdate = () => {
    const v = ref.current;
    if (!v) return;
    if (stop.tick(v.currentTime)) v.pause();
    put({ at: v.currentTime });
    if (clip) onTime?.(v.currentTime);
  };
  const act = {
    onToggle: () => {
      const v = ref.current;
      if (!v) return;
      if (!v.paused) return v.pause();
      // Play at the end starts again from 0 (review M2).
      if (v.ended || atEnd(v.currentTime, v.duration)) v.currentTime = 0;
      void v.play().catch(() => undefined);
    },
    onSeek: (sec: number) => {
      if (ref.current) ref.current.currentTime = sec;
      put({ at: sec });
      // Scrubbed out of the range being played: it no longer stops there, and Rx's chip and stretch go (review L1).
      if (leavesRange(sec, range)) {
        stop.arm(null);
        onLeaveRange?.();
      }
    },
    onCaptions: () => {
      const track = Array.from(ref.current?.textTracks ?? []).find((t) => t.kind === 'captions' || t.kind === 'subtitles');
      if (!track) return;
      track.mode = track.mode === 'showing' ? 'hidden' : 'showing';
      put({ captions: track.mode === 'showing' });
    },
    onSound: () => {
      const v = ref.current;
      if (v) v.muted = !v.muted;
    },
    onFullScreen: () => toggleFullScreen(document as unknown as FullDoc, box.current, ref.current as FullVideo | null),
  };
  // The keys, as the hint row says (board ClipWeb): ← → 5 s, Space, C captions, T transcript, F full screen. A key
  // pressed on one of the foot's own buttons is that button's. ← → on the focused track step it (they reach the box).
  const onKeyDown = (e: { key: string; target: unknown; preventDefault: () => void }) => {
    const v = ref.current;
    poke();
    if (!v || (e.target !== box.current && (e.key === ' ' || e.key === 'Enter'))) return;
    const to = keyStep(e.key, v.currentTime, length);
    const k = to === null ? clipKey(e.key) : null;
    if (to === null && k === null) return;
    e.preventDefault();
    if (to !== null) act.onSeek(to);
    else if (k === 'pause') act.onToggle();
    else if (k === 'captions') act.onCaptions();
    else if (k === 'transcript') onTranscript?.();
    else if (k === 'fullscreen' && foot.hasFullScreen) act.onFullScreen();
  };
  // The title is said once, by the box (review L4).
  return (
    <div ref={box} tabIndex={0} role="group" aria-label={title} onKeyDown={onKeyDown} onMouseMove={poke} onFocus={poke} style={{ ...style, position: 'relative', overflow: 'hidden', outlineOffset: -2 }}>
      <video
        ref={ref}
        src={url}
        poster={poster ?? undefined}
        disablePictureInPicture
        playsInline
        preload="metadata"
        onClick={() => (shown ? act.onToggle() : poke())}
        onTimeUpdate={onTimeUpdate}
        onEnded={clip ? onEnd : onDone}
        onPlay={() => (put({ paused: false }), onPlaying?.(true))}
        onPause={() => (put({ paused: true }), onPlaying?.(false))}
        onVolumeChange={() => put({ muted: !!ref.current?.muted })}
        onError={onError}
        style={{ width: '100%', height: '100%', display: 'block', objectFit: 'contain' }}
      />
      <ClipFoot {...foot} {...act} length={length} stretch={stretch} shown={shown} onActive={poke} />
    </div>
  );
}
