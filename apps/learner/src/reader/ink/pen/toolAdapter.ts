import { UNKNOWN_TOOLS, type ToolPort } from './toolPort';

/** iOS and the web: no per-pointer tool from the device (the pen's input falls back to its rules). */
export const tools: ToolPort = UNKNOWN_TOOLS;
