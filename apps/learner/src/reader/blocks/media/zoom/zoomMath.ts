/**
 * The zoom viewer's geometry (board "Picture zoom"), kept pure so it is the same on phone, tablet and web and tested
 * without a screen. A view is the picture's scale over "fit" and where its centre sits, in points from the middle of
 * the viewing area. Scale 1 is the whole picture fitted; 4 is the most.
 */
export interface ZoomView {
  scale: number;
  x: number;
  y: number;
}
export interface Size {
  width: number;
  height: number;
}
export interface Point {
  x: number;
  y: number;
}

export const FIT: ZoomView = { scale: 1, x: 0, y: 0 };
export const MAX_SCALE = 4;
/** What + and − step through. */
export const ZOOM_STEPS = [1, 1.5, 2, 3, 4] as const;
/** Where a double tap goes from fit. */
export const DOUBLE_TAP_SCALE = 2;

/** The picture fitted whole inside the area, keeping its shape. */
export function fitBox(picture: Size, area: Size): Size {
  if (picture.width <= 0 || picture.height <= 0 || area.width <= 0 || area.height <= 0) return { width: 0, height: 0 };
  const k = Math.min(area.width / picture.width, area.height / picture.height);
  return { width: picture.width * k, height: picture.height * k };
}

/** The view kept in bounds: scale between fit and 400%, and never panned so far that a gap opens at an edge. */
export function clampView(v: ZoomView, fit: Size, area: Size): ZoomView {
  const scale = Math.min(MAX_SCALE, Math.max(1, v.scale));
  const mx = Math.max(0, (fit.width * scale - area.width) / 2);
  const my = Math.max(0, (fit.height * scale - area.height) / 2);
  return { scale, x: Math.min(mx, Math.max(-mx, v.x)), y: Math.min(my, Math.max(-my, v.y)) };
}

/** Zoom to `scale` keeping the picture's point under `focal` (points from the area's middle) where it is. */
export function zoomAt(v: ZoomView, scale: number, focal: Point, fit: Size, area: Size): ZoomView {
  const s = Math.min(MAX_SCALE, Math.max(1, scale));
  const k = s / v.scale;
  return clampView({ scale: s, x: focal.x - (focal.x - v.x) * k, y: focal.y - (focal.y - v.y) * k }, fit, area);
}

/** The next step up or down from a scale. */
export const stepIn = (scale: number): number => ZOOM_STEPS.find((s) => s > scale + 0.01) ?? MAX_SCALE;
export const stepOut = (scale: number): number => [...ZOOM_STEPS].reverse().find((s) => s < scale - 0.01) ?? 1;

/** Where a point of the picture (its share of width and height) is drawn, in the area's own points. */
export function pointOnScreen(share: Point, v: ZoomView, fit: Size, area: Size): Point {
  return { x: area.width / 2 + v.x + (share.x - 0.5) * fit.width * v.scale, y: area.height / 2 + v.y + (share.y - 0.5) * fit.height * v.scale };
}

/** The scale as the control shows it: "150%". */
export const percent = (scale: number): string => `${Math.round(scale * 100)}%`;
