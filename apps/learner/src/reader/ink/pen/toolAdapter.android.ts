import { requireOptionalNativeModule } from 'expo';
import { TOOL_WITHIN_MS, toolOf, UNKNOWN_TOOLS, type ToolPort } from './toolPort';

interface PointerToolModule {
  install(): void;
  toolAt(x: number, y: number, withinMs: number): string;
}

/**
 * Android: the tool of each pointer, from the local module `modules/pointer-tool` (`MotionEvent.getToolType`). Only with
 * the pen on (the flag is read here, as the build inlines it): with it off the module is never asked for, and its
 * window wrapper is never installed. A build without the module (an update on an older binary) answers `unknown`.
 */
const native = process.env.EXPO_PUBLIC_PEN === '1' ? requireOptionalNativeModule<PointerToolModule>('PointerTool') : null;
native?.install();

export const tools: ToolPort = native ? { toolAt: (abs) => toolOf(native.toolAt(abs.x, abs.y, TOOL_WITHIN_MS)) } : UNKNOWN_TOOLS;
