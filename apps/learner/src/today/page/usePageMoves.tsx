import { type AppScreen, useReducedMotion, useWindowFoot } from '@skillrx/ui';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentProps, type ComponentRef } from 'react';
import { Platform, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { type Box, boxIn } from './boxes';
import { landed, landingNote } from './landed';
import { LandingPage } from './LandingPage';
import { OpeningPage } from './OpeningPage';

type Scroller = NonNullable<ComponentProps<typeof AppScreen>['scrollRef']>;

/** Today is not kept behind the page longer than this while the new day is read. */
const WAIT_MS = 1500;
/** The navigation's room at the window's foot: a day behind it is not in view. */
const FOOT = 120;
const STAYS_MS = 900;

/**
 * The two moves between Today and its note (ADR-0045): the page grows into the note, and a note just finished shrinks
 * into today's place in the week. `finished` are the notes the server says were read today. With reduced motion the
 * note simply opens, and the day is simply ticked.
 */
export function usePageMoves(finished: readonly string[] | null) {
  const still = useReducedMotion();
  const foot = useWindowFoot();
  const over = useRef<ComponentRef<typeof View>>(null);
  const page = useRef<ComponentRef<typeof View> | null>(null);
  const day = useRef<ComponentRef<typeof View> | null>(null);
  const scroller: Scroller = useRef(null);
  const scrolled = useRef(0);
  const [grows, setGrows] = useState<{ slug: string; from: Box; to: Box } | null>(null);
  const [lands, setLands] = useState<string | null>(() => (still ? null : landingNote()));
  const [target, setTarget] = useState<{ box: Box; over: Box } | null>(null);

  // Back on Today the grown page is gone; and a Today that was kept behind the note takes the landing up here.
  useFocusEffect(
    useCallback(() => {
      if (still) landed();
      else setLands(landingNote());
      return () => setGrows(null);
    }, [still]),
  );

  const open = useCallback(
    async (slug: string) => {
      const at = still ? null : await boxIn(page.current, over.current);
      if (at) setGrows({ slug, from: at.box, to: at.over });
      else router.push({ pathname: '/topic/[slug]', params: { slug } });
    },
    [still],
  );

  const end = useCallback(() => {
    landed();
    setLands(null);
    setTarget(null);
  }, []);
  const ready = !!lands && !!finished?.includes(lands);
  useEffect(() => {
    if (!lands || ready) return;
    const t = setTimeout(end, WAIT_MS);
    return () => clearTimeout(t);
  }, [lands, ready, end]);
  const back = useRef<{ from: number; to: number } | null>(null);
  useEffect(() => {
    if (!ready) return;
    let live = true;
    void (async () => {
      let at = await boxIn(day.current, over.current);
      const below = at ? at.box.y + at.box.height + FOOT - foot : 0;
      if (live && at && below > 0) {
        const to = scrolled.current + below;
        back.current = { from: scrolled.current, to };
        scroller.current?.scrollTo({ y: to, animated: false });
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        at = await boxIn(day.current, over.current);
      }
      if (!live) return;
      if (at) setTarget(at);
      else end();
    })();
    return () => {
      live = false;
    };
  }, [ready, foot, end]);
  const down = useCallback(() => {
    end();
    // The day was below the window: once she has seen it ticked, back up, unless she has moved the page herself.
    const b = back.current;
    back.current = null;
    if (b) setTimeout(() => Math.abs(scrolled.current - b.to) < 24 && scroller.current?.scrollTo({ y: b.from, animated: true }), STAYS_MS);
  }, [end]);
  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrolled.current = e.nativeEvent.contentOffset.y;
  }, []);

  const go = useCallback(() => {
    if (grows) router.push({ pathname: '/topic/[slug]', params: Platform.OS === 'web' ? { slug: grows.slug } : { slug: grows.slug, grown: '1' } });
  }, [grows]);
  const layer = (
    <View ref={over} collapsable={false} pointerEvents={grows || lands ? 'auto' : 'none'} style={styles.layer}>
      {grows ? <OpeningPage from={grows.from} to={grows.to} onOpen={go} /> : null}
      {lands ? <LandingPage over={target?.over ?? null} to={target?.box ?? null} onLanded={down} /> : null}
    </View>
  );
  return { open, layer, landing: !!lands, page, day, scroller, onScroll };
}

const styles = StyleSheet.create({ layer: { ...StyleSheet.absoluteFill, overflow: 'hidden' } as object });
