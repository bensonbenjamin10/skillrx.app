/**
 * The pen is off unless the build sets `EXPO_PUBLIC_PEN=1` (R1-166..171, behind this switch until the device pass,
 * R1-171): staging sets it. Read once at build time, as every `EXPO_PUBLIC_` value is.
 */
export const PEN_ON = process.env.EXPO_PUBLIC_PEN === '1';
