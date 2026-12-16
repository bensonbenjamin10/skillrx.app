import { requireOptionalNativeModule } from 'expo';
import { logCode } from '../log';
import { toolsOf, type ToolModule, type ToolPort } from './toolPort';

/**
 * Android: the tool of each pointer, from the local module `modules/pointer-tool` (`MotionEvent.getToolType`). Only with
 * the pen on (the flag is read here, as the build inlines it): with it off the module is never asked for, and its
 * window wrapper is never installed. A build without the module (an update on an older binary), or a module that
 * throws, answers `unknown` ({@link toolsOf}).
 */
const native = process.env.EXPO_PUBLIC_PEN === '1' ? requireOptionalNativeModule<ToolModule>('PointerTool') : null;

export const tools: ToolPort = toolsOf(native, logCode);
