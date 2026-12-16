import type { InkPoint } from '@skillrx/contracts';

/**
 * What touched the glass, as the device itself says, per pointer (R1-167, Benson's Galaxy Tab S9 Ultra): the port the
 * pen's input asks. Gesture Handler's own answer is one type per gesture (see `input.ts`); Android knows each pointer's
 * tool, and its adapter (`toolAdapter.android.ts`, over the local module `modules/pointer-tool`) passes it on. Where
 * nothing knows (iOS, the web, a build without the module) the answer is `unknown`, and the pen falls back to its rules.
 *
 * - `palm`: Android's palm, or a "finger" whose contact is as wide as the side of a hand. It never draws.
 * - `eraser`: the eraser end of a stylus. It is the pen.
 */
export type PointerTool = 'stylus' | 'eraser' | 'finger' | 'palm' | 'mouse' | 'unknown';

export interface ToolPort {
  /** What landed at `abs` (window px, as Gesture Handler gives it) a moment ago. */
  toolAt(abs: InkPoint): PointerTool;
}

/** How far back (ms) a landing is looked for: the JS hears of a touch a little after the device records it. */
export const TOOL_WITHIN_MS = 1000;

const TOOLS: readonly string[] = ['stylus', 'eraser', 'finger', 'palm', 'mouse'];
/** The device's answer, checked: anything it does not name is `unknown`. */
export const toolOf = (s: unknown): PointerTool => (typeof s === 'string' && TOOLS.includes(s) ? (s as PointerTool) : 'unknown');

/** Nothing knows: iOS (Gesture Handler's type there is the touches' own), the web, a build without the module. */
export const UNKNOWN_TOOLS: ToolPort = { toolAt: () => 'unknown' };
