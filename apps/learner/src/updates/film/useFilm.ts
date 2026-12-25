import { type Film, sceneSeconds } from '@skillrx/contracts';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import MOVE from '../../../assets/updates/film-move.mp3';
import MUSIC from '../../../assets/updates/film-music.mp3';
import { takeFloor } from '../../reader/listen/player/floor';
import { createSound } from './sound';
import { createSoundtrack, type Soundtrack } from './soundtrack';

/** Whether the doctor last chose to hear the music, for every film in this run of the app. */
let chosen = true;

/**
 * A film playing: which scene is on, and its sound. Nothing sounds before Play. It stops when the page is left, or the
 * app or tab goes behind another.
 */
export function useFilm(film: Film) {
  const seconds = useMemo(() => sceneSeconds(film), [film]);
  const [state, setState] = useState<{ scene: number; playing: boolean; begun: boolean; ended: boolean; round: number }>({ scene: 0, playing: false, begun: false, ended: false, round: 0 });
  const [music, setMusic] = useState(chosen);
  const track = useRef<Soundtrack | null>(null);
  /** Seconds of this scene already played, and when it last went on. */
  const past = useRef(0);
  const since = useRef<number | null>(null);
  const { scene, playing, begun, ended } = state;

  const now = useCallback(() => past.current + (since.current === null ? 0 : (performance.now() - since.current) / 1000), []);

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
    takeFloor(); // a note Rx is reading aloud pauses
    const s = (track.current ??= createSoundtrack({ createSound, music: MUSIC, move: MOVE }));
    s.set(chosen);
    s.play(again);
    setState((x) => (again ? { scene: 0, playing: true, begun: true, ended: false, round: x.round + 1 } : { ...x, playing: true }));
  }, [playing, begun, ended, pause]);
  const toggleMusic = useCallback(() => {
    chosen = !chosen;
    setMusic(chosen);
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
  return { ...state, seconds, music, toggle, toggleMusic };
}
