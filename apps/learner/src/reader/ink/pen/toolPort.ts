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
  /** What landed at `abs` (dp from the content view, Gesture Handler's `absoluteX/Y`) a moment ago. */
  toolAt(abs: InkPoint): PointerTool;
}

/** How far back (ms) a landing is looked for: the JS hears of a touch a little after the device records it. */
export const TOOL_WITHIN_MS = 1000;

const TOOLS: readonly string[] = ['stylus', 'eraser', 'finger', 'palm', 'mouse'];
/** The device's answer, checked: anything it does not name is `unknown`. */
export const toolOf = (s: unknown): PointerTool => (typeof s === 'string' && TOOLS.includes(s) ? (s as PointerTool) : 'unknown');

/** Nothing knows: iOS (Gesture Handler's type there is the touches' own), the web, a build without the module. */
export const UNKNOWN_TOOLS: ToolPort = { toolAt: () => 'unknown' };

/** The device module's two calls (Android's `modules/pointer-tool`). */
export interface ToolModule {
  install(): void;
  toolAt(x: number, y: number, withinMs: number): string;
}

/**
 * The port over the device module, unable to throw (R1-167 review M3): `install` runs at the module's first require and
 * `toolAt` inside a gesture callback, where an uncaught error is fatal in a release build. A failure answers `unknown`,
 * the pen's safe fallback, and is reported once (`fail`) with the error's name only. No module: `unknown` always.
 */
export function toolsOf(module: ToolModule | null, fail: (code: string, detail: string) => void): ToolPort {
  if (!module) return UNKNOWN_TOOLS;
  const name = (err: unknown) => (err instanceof Error ? err.name : 'UNKNOWN');
  try {
    module.install();
  } catch (err) {
    fail('READER_PEN_TOOL_INSTALL_FAILED', name(err));
    return UNKNOWN_TOOLS;
  }
  let told = false;
  return {
    toolAt: (abs) => {
      try {
        return toolOf(module.toolAt(abs.x, abs.y, TOOL_WITHIN_MS));
      } catch (err) {
        if (!told) fail('READER_PEN_TOOL_FAILED', name(err));
        told = true;
        return 'unknown';
      }
    },
  };
}
