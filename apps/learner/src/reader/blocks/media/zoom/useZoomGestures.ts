import { type ComponentRef, type RefObject, useEffect, useMemo, useRef } from 'react';
import { type GestureResponderEvent, PanResponder, Platform, type View } from 'react-native';
import { clampView, DOUBLE_TAP_SCALE, FIT, type Point, type Size, type ZoomView, zoomAt } from './zoomMath';

interface Args {
  area: Size;
  fit: Size;
  view: ZoomView;
  setView: (v: ZoomView) => void;
  /** The viewing area, measured for where the fingers are and, on the web, given the wheel. */
  areaRef: RefObject<ComponentRef<typeof View> | null>;
}

const TAP_SLOP = 8;
const DOUBLE_TAP_MS = 300;

type Touch = { pageX: number; pageY: number };
const touchesOf = (e: GestureResponderEvent): Touch[] => e.nativeEvent.touches as unknown as Touch[];
const spread = (t: Touch[]): number => (t.length < 2 ? 0 : Math.hypot(t[0]!.pageX - t[1]!.pageX, t[0]!.pageY - t[1]!.pageY));
const middle = (t: Touch[]): Point => (t.length < 2 ? { x: t[0]?.pageX ?? 0, y: t[0]?.pageY ?? 0 } : { x: (t[0]!.pageX + t[1]!.pageX) / 2, y: (t[0]!.pageY + t[1]!.pageY) / 2 });

/**
 * The viewer's hands (board "Picture zoom"): drag to look around, pinch to zoom around the fingers, double-tap to go
 * to 200% at that point and back to fit; on the web the mouse drags, and the wheel zooms around the pointer. Built on
 * React Native's own responder, so phone, tablet and web behave alike with no gesture library.
 */
export function useZoomGestures({ area, fit, view, setView, areaRef }: Args) {
  // Every handler reads the current area, fit, view and setter through this ref: the responder is made once, and a
  // stale closure would clamp against the area of the first render (0×0 before layout) and undo every pan.
  const latest = useRef({ area, fit, view, setView });
  latest.current = { area, fit, view, setView };
  const origin = useRef<Point>({ x: 0, y: 0 });
  const measure = () => areaRef.current?.measureInWindow((x, y) => (origin.current = { x, y }));
  // A point on the page, as points from the middle of the area.
  const fromMiddle = (p: Point): Point => ({ x: p.x - origin.current.x - latest.current.area.width / 2, y: p.y - origin.current.y - latest.current.area.height / 2 });

  const responder = useMemo(() => {
    let start = FIT;
    let startSpread = 0;
    let startMiddle: Point = { x: 0, y: 0 };
    let moved = false;
    let lastTap = 0;
    const begin = (e: GestureResponderEvent) => {
      const t = touchesOf(e);
      start = latest.current.view;
      startSpread = spread(t);
      startMiddle = middle(t);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        measure();
        moved = false;
        begin(e);
      },
      onPanResponderMove: (e, g) => {
        const t = touchesOf(e);
        const { fit: f, area: a } = latest.current;
        // A second finger landing (or lifting) starts the gesture again from where the picture is now.
        if ((t.length >= 2) !== startSpread > 0) begin(e);
        if (Math.hypot(g.dx, g.dy) > TAP_SLOP) moved = true;
        if (t.length >= 2 && startSpread > 0) {
          moved = true;
          const m = middle(t);
          const zoomed = zoomAt(start, start.scale * (spread(t) / startSpread), fromMiddle(startMiddle), f, a);
          latest.current.setView(clampView({ ...zoomed, x: zoomed.x + m.x - startMiddle.x, y: zoomed.y + m.y - startMiddle.y }, f, a));
          return;
        }
        const now = middle(t);
        latest.current.setView(clampView({ ...start, x: start.x + now.x - startMiddle.x, y: start.y + now.y - startMiddle.y }, f, a));
      },
      onPanResponderRelease: (e) => {
        if (moved) return;
        const now = Date.now();
        if (now - lastTap < DOUBLE_TAP_MS) {
          lastTap = 0;
          const { view: v, fit: f, area: a } = latest.current;
          const p = e.nativeEvent;
          latest.current.setView(v.scale > 1 ? FIT : zoomAt(v, DOUBLE_TAP_SCALE, fromMiddle({ x: p.pageX, y: p.pageY }), f, a));
        } else lastTap = now;
      },
    });
    // The responder reads everything it needs through `latest`; it is made once.
  }, []);

  // The web's wheel (and a trackpad's pinch, which browsers send as a wheel with ctrl) zooms around the pointer.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = areaRef.current as unknown as HTMLElement | null;
    if (!node?.addEventListener) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = node.getBoundingClientRect();
      origin.current = { x: r.left, y: r.top };
      const { view: v, fit: f, area: a } = latest.current;
      latest.current.setView(zoomAt(v, v.scale * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), fromMiddle({ x: e.clientX, y: e.clientY }), f, a));
    };
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, [areaRef.current]);

  return responder.panHandlers;
}
