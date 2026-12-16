/**
 * The points of one ink stroke on the wire (R1-24b, Pen plan v2 "Wire size", v2.1 N-L2): one string per stroke, about
 * two to three bytes a point. A note at its limits (1,500 strokes, 300,000 points) lists in about 1.6 MB of JSON before
 * compression (about 250 bytes a stroke around its points).
 *
 * Layout: base64url (no padding) of bytes. The first byte is the format, {@link INK_POINTS_FORMAT}. Then, per point,
 * x and y as zigzag varints (LEB128): the first point absolute, every later one as the difference from the one before.
 * Numbers are whole: tenths of a px for a stroke in `px`, ten-thousandths of the picture's drawn width and height for
 * a stroke in `box` (0 to 10,000 is the picture's own frame).
 *
 * Strict, so that one stroke has one spelling: only the base64url alphabet, no padding, unused low bits zero; each
 * varint as short as it can be; no bytes left over; 1 to {@link INK_POINTS_MAX} points; each point inside the bounds
 * (checked as it is read, so garbage stops early). The server re-encodes what it keeps. Pure: the app (Hermes, the
 * web) and the server use this one file. The app simplifies a stroke (Ramer–Douglas–Peucker, about 0.5 px) first.
 */

/** The only format so far: x and y. A later one (pressure, say) is a new number, read beside this one. */
export const INK_POINTS_FORMAT = 1;
/** Most points in one stroke. */
export const INK_POINTS_MAX = 2000;
/** Longest points string: 2,000 points at the widest deltas fit with room to spare (about 16,000 characters). */
export const INK_POINTS_TEXT_MAX = 27_000;

export interface InkPoint {
  x: number;
  y: number;
}

/** Inclusive bounds of x and y, in the stroke's own units. */
export interface InkBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/**
 * Where a stroke's points may be (H5c): margins and overflow are allowed; the bounds catch garbage, not drawing.
 * `px` (tenths of a px): x from minus the frame's width to twice it, y from −2,000 px to 20,000 px below the block's top.
 * `box`: the picture's frame and a twentieth of it beyond each edge. Its caption, credit, legend and title are text that
 * reflows and is not in the picture's print, so a stroke starting there is out of bounds: the app keeps picture ink on
 * the picture (M3).
 */
export function inkBounds(space: 'px' | 'box', frameWidth: number): InkBounds {
  if (space === 'box') return { minX: -500, maxX: 10_500, minY: -500, maxY: 10_500 };
  const w = Math.round(frameWidth * 10);
  return { minX: -w, maxX: 2 * w, minY: -20_000, maxY: 200_000 };
}

/** How far a margin may reach past the column edge, in the column's widths (R1-183 review m2). */
export const INK_MARGIN_WIDTHS = 2;
/** And at most this many px, whatever the column: a frame's width is at most 4,000 px, so no window's margin is wider. */
export const INK_MARGIN_PX_MAX = 4000;

/**
 * Where a margin note's points may be (R1-183): x from its own column edge (tenths of a px, growing to the right), y as
 * any `px` stroke. The reader caps the column (600 or 680 px), so a wide window has margins wider than the column: a
 * 2,560 px window with a 680 px column has a 940 px margin, 1.4 columns, past the column bounds' −w. So the margin's own
 * reach is m = min(2w, 4,000 px) beyond the edge (a window up to five columns wide, 3,400 px at 680), and the stroke may
 * also cross the column into the far margin: a left note x ∈ [−m, w + m], a right note x ∈ [−(w + m), m]. The bounds
 * still catch garbage: nothing lands farther than one window from the column.
 */
export function inkMarginBounds(side: 'left' | 'right', columnWidth: number): InkBounds {
  const w = Math.round(columnWidth * 10);
  const m = Math.min(INK_MARGIN_WIDTHS * w, INK_MARGIN_PX_MAX * 10);
  return side === 'left' ? { minX: -m, maxX: w + m, minY: -20_000, maxY: 200_000 } : { minX: -(w + m), maxX: m, minY: -20_000, maxY: 200_000 };
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const VALUE: Record<string, number> = Object.fromEntries([...ALPHABET].map((c, i) => [c, i]));
/** A varint longer than this is never needed (deltas stay under 2^28) and is refused. */
const VARINT_BYTES_MAX = 4;

const zigzag = (n: number): number => (n >= 0 ? n * 2 : -n * 2 - 1);
const unzigzag = (z: number): number => (z % 2 === 0 ? z / 2 : -(z + 1) / 2);

function pushVarint(out: number[], value: number): void {
  let v = value;
  while (v >= 0x80) {
    out.push((v % 0x80) + 0x80);
    v = Math.floor(v / 0x80);
  }
  out.push(v);
}

function toBase64url(bytes: readonly number[]): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const [a, b, c] = [bytes[i]!, bytes[i + 1], bytes[i + 2]];
    const n = (a << 16) | ((b ?? 0) << 8) | (c ?? 0);
    s += ALPHABET[(n >> 18) & 63]! + ALPHABET[(n >> 12) & 63]!;
    if (b !== undefined) s += ALPHABET[(n >> 6) & 63]!;
    if (c !== undefined) s += ALPHABET[n & 63]!;
  }
  return s;
}

/** The bytes of a strict base64url string; null for any other spelling (padding, other letters, stray low bits). */
function fromBase64url(text: string): number[] | null {
  if (text.length % 4 === 1) return null;
  const out: number[] = [];
  for (let i = 0; i < text.length; i += 4) {
    const chunk = text.slice(i, i + 4);
    const v = [...chunk].map((c) => VALUE[c]);
    if (v.some((x) => x === undefined)) return null;
    const [a, b, c, d] = v as number[];
    const n = (a! << 18) | (b! << 12) | ((c ?? 0) << 6) | (d ?? 0);
    out.push((n >> 16) & 255);
    if (chunk.length > 2) out.push((n >> 8) & 255);
    if (chunk.length > 3) out.push(n & 255);
    // Bits past the last whole byte must be zero, or two strings would spell one stroke.
    if (chunk.length === 2 && (n & 0xffff) !== 0) return null;
    if (chunk.length === 3 && (n & 0xff) !== 0) return null;
  }
  return out;
}

/** The largest zigzag value a varint may carry (four bytes). */
const VARINT_MAX = 0x80 ** VARINT_BYTES_MAX - 1;

/**
 * The points as their string. Throws (an app bug) on what the reader would refuse: no points or too many, a point that
 * is not whole, a jump too long for a varint and, given `bounds`, a point outside them. The app passes the stroke's
 * bounds, so a stroke it sends is never dropped as `invalid` for its points.
 */
export function encodeInkPoints(points: readonly InkPoint[], bounds?: InkBounds): string {
  if (points.length < 1 || points.length > INK_POINTS_MAX) throw new RangeError(`a stroke has 1 to ${INK_POINTS_MAX} points`);
  const out: number[] = [INK_POINTS_FORMAT];
  let px = 0;
  let py = 0;
  for (const p of points) {
    if (!Number.isSafeInteger(p.x) || !Number.isSafeInteger(p.y)) throw new RangeError('ink points are whole numbers');
    if (bounds && (p.x < bounds.minX || p.x > bounds.maxX || p.y < bounds.minY || p.y > bounds.maxY)) throw new RangeError('an ink point is outside its bounds');
    const [zx, zy] = [zigzag(p.x - px), zigzag(p.y - py)];
    if (zx > VARINT_MAX || zy > VARINT_MAX) throw new RangeError('an ink point jumps too far');
    pushVarint(out, zx);
    pushVarint(out, zy);
    px = p.x;
    py = p.y;
  }
  return toBase64url(out);
}

/** Why a points string was refused: its spelling, its count, or a point outside the bounds. */
export type InkPointsRefusal = 'spelling' | 'count' | 'bounds';
export type InkPointsRead = { ok: true; points: InkPoint[] } | { ok: false; why: InkPointsRefusal };

/** The points of a string, checked as they are read (see the file's comment for what is refused). */
export function decodeInkPoints(text: string, bounds: InkBounds): InkPointsRead {
  if (text.length === 0 || text.length > INK_POINTS_TEXT_MAX) return { ok: false, why: 'spelling' };
  const bytes = fromBase64url(text);
  if (!bytes || bytes[0] !== INK_POINTS_FORMAT) return { ok: false, why: 'spelling' };
  let i = 1;
  const varint = (): number | null => {
    let v = 0;
    for (let k = 0; k < VARINT_BYTES_MAX; k++) {
      const byte = bytes[i++];
      if (byte === undefined) return null;
      v += (byte & 0x7f) * 0x80 ** k;
      if (byte < 0x80) return k > 0 && byte === 0 ? null : v; // a final 0 after a continuation is a longer spelling
    }
    return null;
  };
  const points: InkPoint[] = [];
  let x = 0;
  let y = 0;
  while (i < bytes.length) {
    if (points.length === INK_POINTS_MAX) return { ok: false, why: 'count' };
    const dx = varint();
    const dy = dx === null ? null : varint();
    if (dx === null || dy === null) return { ok: false, why: 'spelling' };
    x += unzigzag(dx);
    y += unzigzag(dy);
    if (x < bounds.minX || x > bounds.maxX || y < bounds.minY || y > bounds.maxY) return { ok: false, why: 'bounds' };
    points.push({ x, y });
  }
  return points.length === 0 ? { ok: false, why: 'count' } : { ok: true, points };
}
