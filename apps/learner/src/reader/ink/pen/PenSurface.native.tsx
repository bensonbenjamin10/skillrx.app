import type { InkPoint } from '@skillrx/contracts';
import { useEffect, useMemo, useRef, type ComponentRef, type ReactNode } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { GestureDetector, GestureStateManager, PointerType, useHoverGesture, useManualGesture, useSimultaneousGestures, type GestureTouchEvent } from 'react-native-gesture-handler';
import { newAttemptId } from '../../model';
import { useReaderTheme } from '../../theme';
import { announce } from '../focus';
import { isTap } from '../lasso/loop';
import { LassoTextsContext } from '../lasso/texts';
import { inkColour } from '../paint';
import { useInkHere } from '../useInkHere';
import { strokeChange } from './commit';
import { ERASER_RADIUS, sweepHits, type HitLine } from './hit';
import { nearHover, penHovering, restsAt, type HoverMark, type Pointer } from './input';
import { inkHitLines, measureOrigins, originsNear } from './measure';
import { marginOf, tapsTab } from './margin';
import { MarginRules } from './MarginRules';
import type { PenTool } from './mode';
import { penDown } from './showInk';
import { eraseChange } from './steps';
import { tools } from './toolAdapter';
import { TOUCH_IDLE, touchStep, type Touch, type TouchEffect, type TouchEvent } from './touch';
import type { PenWiring } from './wiring';
import { logCode } from '../log';

/** The stroke being drawn: its points in the surface's px, and the live line it paints (taken off only if still its own). */
interface Stroke {
  tool: PenTool;
  points: InkPoint[];
  live: readonly InkPoint[] | null;
  eraser: { lines: HitLine[] | null; hits: Set<string>; from: number } | null;
  /** When the pen went down (a tap on a margin tab opens it, L2). */
  t?: number;
}

const EMPTY: ReadonlySet<string> = new Set();
const reportedOf = (t: PointerType): Pointer => (t === PointerType.STYLUS ? 'stylus' : t === PointerType.TOUCH ? 'touch' : 'other');
type TouchData = GestureTouchEvent['allTouches'][number];
const touchOf = (x: TouchData): Touch => ({ id: x.id, at: { x: x.x, y: x.y }, abs: { x: x.absoluteX, y: x.absoluteY } });
const yes = () => true;
/** Frames the live line stays after a lift, until the block's own layer has drawn the stroke (L3: no blink). */
const KEEP_FRAMES = 3;
const afterFrames = (n: number, run: () => void): void => void requestAnimationFrame(() => (n > 1 ? afterFrames(n - 1, run) : run()));

/**
 * The pen's input adapter (R1-167, iOS and Android): with `GestureRoot`, the only code that loads Gesture Handler, and
 * only with the pen on (`PenArea.native.tsx`). It lies over the whole of the note's scroll content (the column, its
 * margins and the mark lane: H2), and feeds each touch to the touch machine (`touch.ts`), doing what it says: hold the
 * touch, give it to the page, draw. Each pointer's tool comes from the device where it can say (`toolAdapter`: Android's
 * per-pointer tool type). A hovering pen shows a dot where it will land, and, where the device cannot say, tells a pen
 * that lands next to a resting finger from the finger (H1).
 *
 * With the tools closed the gesture does not cancel the note's own presses when it holds a pen's touch (so a pen's tap on
 * an option still presses it); once the pen draws, the surface takes the touch from them. With the tools open a pen
 * never presses. With "Draw with a finger" on, links and options wait until Done (a tap is not a press).
 */
export function PenSurface({ pen, children }: { pen: PenWiring; children: ReactNode }) {
  const here = useInkHere();
  const t = useReaderTheme();
  const surface = useRef<ComponentRef<typeof View>>(null);
  const now = useRef({ pen, here, t });
  now.current = { pen, here, t };
  const state = useRef(TOUCH_IDLE);
  const stroke = useRef<Stroke | null>(null);
  const hover = useRef<HoverMark | null>(null);
  /** The pen's hover has begun and not ended (board PenTouch: a resting hand does nothing while it hovers). */
  const hoverOn = useRef(false);

  const origins = useMemo(() => originsNear((ids) => measureOrigins(surface.current, now.current.pen.origins, now.current.pen.blocks)(ids), () => now.current.pen.blocks.map((b) => b.id)), []);
  // The blocks' rows (R1-174): a stroke starting in the margin beside one is a margin note.
  const rows = useMemo(() => originsNear((ids) => measureOrigins(surface.current, now.current.pen.margin?.rows ?? now.current.pen.origins, now.current.pen.blocks)(ids), () => now.current.pen.blocks.map((b) => b.id)), []);
  useEffect(() => {
    origins.clear();
    rows.clear();
  }, [origins, rows, pen.blocks, here]);

  const handlers = useMemo(() => {
    const sweep = (s: Stroke) => {
      const e = s.eraser;
      if (!e?.lines) return;
      let fresh = false;
      for (let i = Math.max(0, e.from - 1); i < s.points.length; i++) {
        for (const id of sweepHits(s.points[Math.max(0, i - 1)]!, s.points[i]!, e.lines, ERASER_RADIUS)) {
          if (e.hits.has(id)) continue;
          e.hits.add(id);
          fresh = true;
        }
      }
      e.from = s.points.length;
      if (fresh) now.current.pen.hiding.set(new Set(e.hits));
    };
    const endLive = (s: Stroke) => {
      const { live, margin } = now.current.pen;
      if (s.live && live.get().stroke?.points === s.live) live.end();
      margin?.writing.set(null);
    };
    /** A pen stroke starting in the margin beside a block lights that block's edge while she writes (board rule 2). */
    const besideOf = (s: Stroke, at: InkPoint) => {
      const { margin, device } = now.current.pen;
      if (!margin || device !== 'tablet') return;
      void Promise.all([origins.near(at), rows.near(at)]).then(([r, w]) => {
        const t = stroke.current === s ? marginOf(at, r, w) : null;
        if (t) margin.writing.set({ block: t.block, side: t.side });
      });
    };
    const draw = (from: Touch) => {
      const { pen: p, t: theme } = now.current;
      if (!p.mode.open) {
        p.act({ kind: 'penTouched', at: from.at.y });
        announce('Pen tools open');
      }
      const tool = p.mode.tool;
      // "Show my ink" off: this touch shows her ink again; an eraser or a lasso touch does only that (review H1, M3).
      const down = penDown(tool, p.inkOff);
      if (down.show) p.showInk?.(true);
      if (!down.start) return;
      if (tool === 'lasso') {
        // A new loop lets go of the last, and of the note's selection (M2); it is drawn as it goes, in the reader's ink (R1-169).
        p.lasso?.started();
        p.live.start('lasso', theme.ink, [from.abs]);
        stroke.current = { tool, points: [from.at], live: p.live.get().stroke?.points ?? null, eraser: null };
        return;
      }
      // A full note takes no stroke: none is drawn, and the note-full line says why (R1-168, review L6).
      if (tool !== 'eraser' && p.store.full?.()) return;
      p.live.start(tool, tool === 'highlighter' ? theme.penHighlighter : inkColour(theme, p.mode.colour), [from.abs]);
      const s: Stroke = { tool, points: [from.at], live: p.live.get().stroke?.points ?? null, eraser: tool === 'eraser' ? { lines: null, hits: new Set(), from: 0 } : null, t: Date.now() };
      stroke.current = s;
      if (!s.eraser) return besideOf(s, from.at);
      void inkHitLines(surface.current, p.origins, p.blocks, p.over.current, p.margin).then((lines) => {
        if (stroke.current !== s || !s.eraser) return;
        s.eraser.lines = lines;
        sweep(s);
      });
    };
    const point = (at: Touch) => {
      const s = stroke.current;
      if (!s) return;
      s.points.push(at.at);
      now.current.pen.live.add(at.abs);
      if (s.eraser) sweep(s);
    };
    const lift = () => {
      const s = stroke.current;
      stroke.current = null;
      if (!s) return;
      const p = now.current.pen;
      if (s.tool === 'lasso') {
        // The live loop stays until the kept loop is drawn in its place, so nothing blinks at the lift (review M3).
        if (p.lasso) p.lasso.closed(s.points, surface.current, () => afterFrames(KEEP_FRAMES, () => endLive(s)));
        else endLive(s);
        return;
      }
      if (s.tool === 'eraser') {
        endLive(s);
        const hits = [...(s.eraser?.hits ?? [])];
        if (hits.length) {
          const id = newAttemptId();
          p.store.make(eraseChange(id, p.topic, p.version, hits));
          p.erased(hits.length, id);
        }
        p.hiding.set(EMPTY);
        return;
      }
      const drawn = { tool: s.tool, colour: s.tool === 'highlighter' ? ('yellow' as const) : p.mode.colour, points: s.points };
      const writing = { topic: p.topic, version: p.version, blocks: p.blocks, here: now.current.here, device: p.device, newId: newAttemptId, rowsNear: p.margin ? rows.near : undefined };
      void tapsTab(s.points, s.t ?? 0, surface.current, p.margin?.tabAt.current)
        .then((tab) => (tab ? null : strokeChange(drawn, origins.near, writing)))
        .then((c) => c && p.store.make(c))
        .catch((err: unknown) => logCode('READER_PEN_STROKE_FAILED', err instanceof Error ? err.name : 'UNKNOWN'))
        // The live line stays until the block's layer has drawn the stroke, so nothing blinks between the two (L3).
        .finally(() => afterFrames(KEEP_FRAMES, () => endLive(s)));
    };
    const drop = () => {
      const s = stroke.current;
      stroke.current = null;
      if (!s) return;
      endLive(s);
      if (s.eraser) now.current.pen.hiding.set(EMPTY);
    };
    const apply = (tag: number, f: TouchEffect) => {
      switch (f.kind) {
        case 'activate':
          return GestureStateManager.activate(tag);
        case 'fail':
          return GestureStateManager.fail(tag);
        case 'end':
          return GestureStateManager.deactivate(tag);
        case 'draw':
          return draw(f.from);
        case 'point':
          return point(f.at);
        case 'lift':
          return lift();
        case 'drop':
          return drop();
        case 'pen':
          return now.current.pen.penUsed?.();
      }
    };
    const run = (tag: number, e: TouchEvent) => {
      const r = touchStep(state.current, e, now.current.pen.mode);
      state.current = r.state;
      for (const f of r.effects) apply(tag, f);
    };
    return {
      down(e: GestureTouchEvent) {
        for (const x of e.changedTouches) {
          const touch = touchOf(x);
          // The device's own answer for this pointer first (Android), Gesture Handler's and the hover's only without it.
          const at = Date.now();
          const others = e.allTouches.filter((a) => a.id !== x.id).length;
          run(e.handlerTag, { kind: 'down', touch, reported: reportedOf(e.pointerType), near: nearHover(hover.current, touch.abs, at), tool: tools.toolAt(touch.abs), hovering: penHovering(hover.current, hoverOn.current, at), others, heard: hover.current !== null });
        }
      },
      move: (e: GestureTouchEvent) => run(e.handlerTag, { kind: 'move', touches: e.changedTouches.map(touchOf) }),
      up(e: GestureTouchEvent) {
        const ids = e.changedTouches.map((x) => x.id);
        run(e.handlerTag, { kind: 'up', ids, left: e.allTouches.filter((x) => !ids.includes(x.id)).length });
      },
      cancel: (e: { handlerTag: number }) => run(e.handlerTag, { kind: 'cancel' }),
      /** While a stroke is drawn, or a hand rests while the pen hovers, the surface takes the touch from the press under it. */
      holds: () => !!state.current.follow?.drawing || (state.current.held && !state.current.follow),
      /**
       * A touch starting while the pen hovers is a resting hand: the surface takes it at once, so nothing under it is
       * pressed. Not where the pen hovered: that is the pen landing, and its tap still presses (review M2).
       */
      rests: (e: GestureResponderEvent) => restsAt(hover.current, hoverOn.current, { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY }, Date.now()),
    };
  }, [origins, rows]);

  const open = pen.mode.open;
  const draw = useManualGesture(
    useMemo(
      () => ({
        runOnJS: true,
        disableReanimated: true,
        // With the tools closed a held pen's tap must still press (an option, a link); open, a pen never presses.
        cancelsJSResponder: open,
        cancelsTouchesInView: open,
        onTouchesDown: handlers.down,
        onTouchesMove: handlers.move,
        onTouchesUp: handlers.up,
        onTouchesCancel: handlers.cancel,
        onFinalize: (e: { canceled: boolean; handlerTag: number }) => void (e.canceled && handlers.cancel(e)),
      }),
      [handlers, open],
    ),
  );
  const hovering = useHoverGesture(
    useMemo(
      () => ({
        runOnJS: true,
        disableReanimated: true,
        // A hover is not a touch: activating it must not cancel the note's touch. With the default (true) every hover
        // of the pen asked Android to cancel a touch that had already ended ("Can't cancel already finished gesture",
        // 26 times in the R1-167 device check). Nor does it cancel touches in the views under it.
        cancelsJSResponder: false,
        cancelsTouchesInView: false,
        onUpdate: (e: { pointerType: PointerType; absoluteX: number; absoluteY: number }) => {
          const stylus = e.pointerType === PointerType.STYLUS;
          const at = { x: e.absoluteX, y: e.absoluteY };
          if (stylus) hover.current = { at, t: Date.now() };
          hoverOn.current = stylus;
          now.current.pen.live.hoverAt(stylus ? at : null);
        },
        onFinalize: () => {
          hoverOn.current = false;
          now.current.pen.live.hoverAt(null);
        },
      }),
      [],
    ),
  );
  const both = useSimultaneousGestures(draw, hovering);
  const fingerDraws = pen.mode.open && pen.mode.finger;
  // A finger's tap on the note lets go of the loop (a pen's tap is a loop round nothing); a scroll does not (review L6).
  const tap = useRef<{ x: number; y: number; t: number } | null>(null);
  const touchStart = (e: GestureResponderEvent) => void (tap.current = e.nativeEvent.touches.length <= 1 ? { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY, t: Date.now() } : null);
  const touchEnd = (e: GestureResponderEvent) => {
    const down = tap.current;
    tap.current = null;
    if (down && now.current.pen.mode.tool === 'lasso' && isTap(down, { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY, t: Date.now() })) now.current.pen.lasso?.letGo();
  };
  return (
    <GestureDetector gesture={both}>
      <View ref={surface} collapsable={false} style={styles.surface} onLayout={() => (origins.clear(), rows.clear())} onStartShouldSetResponderCapture={fingerDraws ? yes : handlers.rests} onMoveShouldSetResponderCapture={handlers.holds} onTouchStart={pen.lasso ? touchStart : undefined} onTouchEnd={pen.lasso ? touchEnd : undefined}>
        <MarginRules pen={pen} />
        <LassoTextsContext.Provider value={pen.lasso?.texts ?? null}>{children}</LassoTextsContext.Provider>
        {pen.lasso?.overlay}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({ surface: { flexGrow: 1 } });
