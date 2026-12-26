/**
 * The pen is off unless the build sets `EXPO_PUBLIC_PEN=1` (R1-166..171). Benson tested it on a tablet and switched it on, 26 Dec 2026
 * (R1-171): the web app's Railway service and the store build profiles (eas.json) set it. The web shows ink, never writes it. Read once at build time, as every `EXPO_PUBLIC_` value is.
 */
export const PEN_ON = process.env.EXPO_PUBLIC_PEN === '1';
