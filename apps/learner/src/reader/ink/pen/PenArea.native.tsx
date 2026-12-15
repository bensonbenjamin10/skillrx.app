import type { InkPoint } from '@skillrx/contracts';
import { useMemo, useRef, type ComponentRef, type ReactNode } from 'react';
import { View } from 'react-native';
import { GestureDetector, GestureStateManager, PointerType, useHoverGesture, useManualGesture, useSimultaneousGestures, type GestureTouchEvent } from 'react-native-gesture-handler';
import { newAttemptId } from '../../model';
import { useReaderTheme } from '../../theme';
import { useInk } from '../InkContext';
import { inkColour } from '../paint';
import { useInkHere } from '../useInkHere';
import { hitLinesOf, strokeChange } from './commit';
import { ERASER_RADIUS, sweepHits, type HitLine } from './hit';
import { firstTouch, whileWaiting, type Pointer } from './input';
import { measureOrigins } from './measure';
import type { PenTool } from './mode';
import { eraseChange } from './steps';
import type { PenWiring } from './wiring';

/** The one touch being followed: the pen (or the one finger) that draws, from where it came down. */
interface Track {
  id: number;
  pointer: Pointer;
  drawing: boolean;
  tool: PenTool;
  /** In the pen surface's px (the note's content), and in the root's (window) px for the live painter. */
  points: InkPoint[];
  abs: InkPoint[];
  eraser: { lines: HitLine[] | null; hits: Set<string>; from: number } | null;
  /** The live painter's points for this stroke: it is taken off only if it is still this one. */
  live: readonly InkPoint[] | null;
}

const pointerOf = (t: PointerType): Pointer => (t === PointerType.STYLUS ? 'stylus' : t === PointerType.TOUCH ? 'touch' : 'other');
const yes = () => true;

/**
 * The pen's input adapter (R1-167, iOS and Android): the only file that imports Gesture Handler, besides the app's
 * root view. One manual gesture over the note's content decides, for each touch sequence, pen or finger (`input.ts`):
 * a touch it does not take is failed at once, so the page scrolls, links open and words select as before. A touch it
 * takes is activated, which holds the whole touch for the pen: the page does not move and other fingers do nothing
 * until it lifts (Benson's tablet test: never both at once). A hovering pen shows a dot where it will land.
 *
 * Points are measured in this view (the note's content), so the scroll cannot move them; on lift the stroke goes to
 * the block under its first point, measured from that block's ink origin (`commit.ts`). With "Draw with a finger" on,
 * links in the note wait until Done (a tap is not a press).
 */
export function PenArea({ pen, children }: { pen: PenWiring; children: ReactNode }) {
  const ink = useInk();
  const here = useInkHere();
  const t = useReaderTheme();
  const surface = useRef<ComponentRef<typeof View>>(null);
  const now = useRef({ pen, ink, here, t });
  now.current = { pen, ink, here, t };
  const track = useRef<Track | null>(null);

  const handlers = useMemo(() => {
    const measure = () => {
      const { pen: p, ink: k } = now.current;
      return measureOrigins(surface.current, k!.origins, p.blocks);
    };
    const sweep = (tr: Track) => {
      const e = tr.eraser;
      if (!e?.lines) return;
      const fresh: string[] = [];
      for (let i = Math.max(0, e.from - 1); i < tr.points.length; i++) {
        const a = tr.points[Math.max(0, i - 1)]!;
        for (const id of sweepHits(a, tr.points[i]!, e.lines, ERASER_RADIUS)) {
          if (e.hits.has(id)) continue;
          e.hits.add(id);
          fresh.push(id);
        }
      }
      e.from = tr.points.length;
      if (fresh.length) now.current.pen.hide(new Set(e.hits));
    };
    const begin = (tag: number, tr: Track) => {
      GestureStateManager.activate(tag);
      const { pen: p, t: theme } = now.current;
      if (!p.mode.open) p.act({ kind: 'penTouched' });
      tr.drawing = true;
      tr.tool = p.mode.tool;
      const colour = tr.tool === 'highlighter' ? theme.penHighlighter : inkColour(theme, p.mode.colour);
      p.live.start(tr.tool, colour, tr.abs);
      tr.live = p.live.get().stroke?.points ?? null;
      if (tr.tool !== 'eraser') return;
      tr.eraser = { lines: null, hits: new Set(), from: 0 };
      const over = now.current.ink?.plan.over ?? new Map();
      void measure()([...over.keys()]).then((rects) => {
        if (track.current !== tr || !tr.eraser) return;
        tr.eraser.lines = hitLinesOf(over, rects);
        sweep(tr);
      });
    };
    const endLive = (tr: Track) => {
      const { live } = now.current.pen;
      if (tr.live && live.get().stroke?.points === tr.live) live.end();
    };
    const finish = (tr: Track) => {
      const p = now.current.pen;
      if (tr.tool === 'eraser') {
        endLive(tr);
        const hits = [...(tr.eraser?.hits ?? [])];
        if (hits.length) {
          const id = newAttemptId();
          p.store.make(eraseChange(id, p.topic, p.version, hits));
          p.erased(hits.length, id);
        }
        p.hide(new Set());
        return;
      }
      const drawn = { tool: tr.tool, colour: tr.tool === 'highlighter' ? ('yellow' as const) : p.mode.colour, points: tr.points };
      const writing = { topic: p.topic, version: p.version, blocks: p.blocks, here: now.current.here, device: p.device, newId: newAttemptId };
      // The live line stays until the stroke is drawn in its block, so nothing blinks between the two.
      void strokeChange(drawn, measure(), writing)
        .then((c) => c && p.store.make(c))
        .finally(() => endLive(tr));
    };
    const cancel = () => {
      const tr = track.current;
      track.current = null;
      if (!tr?.drawing) return;
      endLive(tr);
      if (tr.tool === 'eraser') now.current.pen.hide(new Set());
    };
    const followed = (e: GestureTouchEvent, tr: Track) => e.allTouches.find((x) => x.id === tr.id) ?? e.changedTouches.find((x) => x.id === tr.id);
    return {
      down(e: GestureTouchEvent) {
        const tr = track.current;
        if (tr) {
          // A second finger while one waits gives the touch to the page (two fingers scroll); while drawing, it is ignored.
          if (!tr.drawing && whileWaiting(tr.pointer, 0, e.numberOfTouches) === 'pass') {
            track.current = null;
            GestureStateManager.fail(e.handlerTag);
          }
          return;
        }
        const touch = e.changedTouches[0];
        if (!touch || !now.current.ink) return GestureStateManager.fail(e.handlerTag);
        const pointer = pointerOf(e.pointerType);
        const verdict = firstTouch(now.current.pen.mode, pointer, e.numberOfTouches);
        if (verdict === 'pass') return GestureStateManager.fail(e.handlerTag);
        const fresh: Track = { id: touch.id, pointer, drawing: false, tool: 'pen', points: [{ x: touch.x, y: touch.y }], abs: [{ x: touch.absoluteX, y: touch.absoluteY }], eraser: null, live: null };
        track.current = fresh;
        if (verdict === 'draw') begin(e.handlerTag, fresh);
      },
      move(e: GestureTouchEvent) {
        const tr = track.current;
        const touch = tr && followed(e, tr);
        if (!tr || !touch) return;
        const p = { x: touch.x, y: touch.y };
        if (!tr.drawing) {
          const start = tr.points[0]!;
          const v = whileWaiting(tr.pointer, Math.hypot(p.x - start.x, p.y - start.y), e.numberOfTouches);
          if (v === 'pass') return void ((track.current = null), GestureStateManager.fail(e.handlerTag));
          tr.points.push(p);
          tr.abs.push({ x: touch.absoluteX, y: touch.absoluteY });
          if (v === 'draw') begin(e.handlerTag, tr);
          return;
        }
        tr.points.push(p);
        tr.abs.push({ x: touch.absoluteX, y: touch.absoluteY });
        now.current.pen.live.add({ x: touch.absoluteX, y: touch.absoluteY });
        if (tr.eraser) sweep(tr);
      },
      up(e: GestureTouchEvent) {
        const tr = track.current;
        if (!tr || !e.changedTouches.some((x) => x.id === tr.id)) return;
        track.current = null;
        // A tap that never drew (a pen's tap with the tools closed) is the page's: a press on an option, a link.
        if (!tr.drawing) return GestureStateManager.fail(e.handlerTag);
        finish(tr);
        GestureStateManager.deactivate(e.handlerTag);
      },
      cancel,
    };
  }, []);

  const draw = useManualGesture(
    useMemo(
      () => ({ runOnJS: true, disableReanimated: true, onTouchesDown: handlers.down, onTouchesMove: handlers.move, onTouchesUp: handlers.up, onTouchesCancel: handlers.cancel, onFinalize: (e: { canceled: boolean }) => void (e.canceled && handlers.cancel()) }),
      [handlers],
    ),
  );
  const hover = useHoverGesture(
    useMemo(
      () => ({
        runOnJS: true,
        disableReanimated: true,
        onUpdate: (e: { pointerType: PointerType; absoluteX: number; absoluteY: number }) => now.current.pen.live.hoverAt(e.pointerType === PointerType.STYLUS ? { x: e.absoluteX, y: e.absoluteY } : null),
        onFinalize: () => now.current.pen.live.hoverAt(null),
      }),
      [],
    ),
  );
  const both = useSimultaneousGestures(draw, hover);
  const fingerDraws = pen.mode.open && pen.mode.finger;
  return (
    <GestureDetector gesture={both}>
      <View ref={surface} collapsable={false} onStartShouldSetResponderCapture={fingerDraws ? yes : undefined}>
        {children}
      </View>
    </GestureDetector>
  );
}
