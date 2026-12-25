import { type Film, type FilmVoice, sceneSeconds } from '@skillrx/contracts';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import MOVE from '../../../assets/updates/film-move.mp3';
import MUSIC from '../../../assets/updates/film-music.mp3';
import { API_URL } from '../../api';
import { mediaPassStore } from '../../reader/blocks/media/usePicturePass';
import { createAudioPlayer } from '../../reader/listen/player/audioPlayer';
import { takeFloor } from '../../reader/listen/player/floor';
import { useSession } from '../../session/context';
import { createSound } from './sound';
import { createSoundtrack, type Soundtrack, type Switches } from './soundtrack';

/** What the doctor last chose, for every film in this run of the app. */
let chosen: Switches = { music: true, voice: true };

/**
 * A film playing: which scene is on, and its sound. Nothing sounds before Play. It stops when the page is left, or the
 * app or tab goes behind another.
 */
export function useFilm(film: Film & { voice: FilmVoice | null }) {
  const { client, doctor } = useSession();
  // The recording may come while the film is open: a film that has begun goes on as it began.
  const [voice, setVoice] = useState(film.voice);
  const seconds = useMemo(() => sceneSeconds(film, voice), [film, voice]);
  const [state, setState] = useState<{ scene: number; playing: boolean; begun: boolean; ended: boolean; round: number }>({ scene: 0, playing: false, begun: false, ended: false, round: 0 });
  const [switches, setSwitches] = useState(chosen);
  /** False once the recording could not be played: the words on the picture are then said by the screen reader. */
  const [heard, setHeard] = useState(true);
  const track = useRef<Soundtrack | null>(null);
  /** Seconds of this scene already played, and when it last went on. */
  const past = useRef(0);
  const since = useRef<number | null>(null);
  const { scene, playing, begun, ended } = state;
  const place = useRef({ scene, seconds });
  place.current = { scene, seconds };
  if (!begun && voice !== film.voice) setVoice(film.voice);

  const now = useCallback(() => past.current + (since.current === null ? 0 : (performance.now() - since.current) / 1000), []);
  const clock = useCallback(() => place.current.seconds.slice(0, place.current.scene).reduce((a, b) => a + b, 0) + now(), [now]);

  const sound = useCallback(() => {
    let last: string | null = null;
    const url = async (path: string, fresh: boolean) => {
      const passes = mediaPassStore(() => client.media.pass());
      if (fresh && last) passes.drop(last);
      last = await passes.get(doctor?.id ?? '');
      return `${API_URL}${path}?p=${encodeURIComponent(last)}`;
    };
    return (track.current ??= createSoundtrack(voice, { createSound, createPlayer: createAudioPlayer, music: MUSIC, move: MOVE, url, heard: setHeard }, clock));
  }, [voice, client, doctor?.id, clock]);

  useEffect(() => {
    if (!playing) return;
    since.current = performance.now();
    const t = setTimeout(() => {
      const last = scene >= seconds.length - 1;
      since.current = null;
      if (last) {
        past.current = seconds[scene]!;
        track.current?.end();
        return setState((s) => ({ ...s, playing: false, ended: true }));
      }
      past.current = 0;
      track.current?.scene();
      setState((s) => ({ ...s, scene: s.scene + 1 }));
    }, Math.max(0, seconds[scene]! - past.current) * 1000);
    return () => {
      clearTimeout(t);
      if (since.current !== null) past.current = now();
      since.current = null;
    };
  }, [playing, scene, seconds, now]);

  const pause = useCallback(() => {
    track.current?.pause();
    setState((s) => (s.playing ? { ...s, playing: false } : s));
  }, []);
  const toggle = useCallback(() => {
    if (playing) return pause();
    const again = !begun || ended;
    if (again) past.current = 0;
    if (ended) place.current = { ...place.current, scene: 0 };
    takeFloor(); // a note Rx is reading aloud pauses
    const s = sound();
    s.set(chosen);
    s.play(again);
    setState((x) => (again ? { scene: 0, playing: true, begun: true, ended: false, round: x.round + 1 } : { ...x, playing: true }));
  }, [playing, begun, ended, pause, sound]);
  const change = useCallback((next: Partial<Switches>) => {
    chosen = { ...chosen, ...next };
    setSwitches(chosen);
    track.current?.set(chosen);
  }, []);

  useFocusEffect(useCallback(() => pause, [pause]));
  useEffect(() => {
    const sub = AppState.addEventListener('change', (to) => to !== 'active' && pause());
    return () => {
      sub.remove();
      track.current?.release();
      track.current = null;
    };
  }, [pause]);
  return { ...state, seconds, spoken: voice !== null, heard: voice !== null && heard, switches, toggle, change };
}
