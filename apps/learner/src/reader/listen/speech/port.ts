/**
 * Speech recognition for spoken checks (R1-162; server plan v2 M10): a port the app owns (CLAUDE.md §3 rule 2), so a
 * recogniser library is one adapter. None is installed in the app yet (iOS and Android need a native module, the
 * microphone and speech permission strings and a new build; the web's recogniser sends audio to Google and must say so
 * first), so the app binds `unavailable.ts`: the check is answered by tap, and the microphone is not shown.
 */
export interface SpeechRecognizer {
  /** Whether this device can hear an answer at all (a recogniser is bound and the platform has one). */
  available(): boolean;
  /**
   * Listens for one short answer. Resolves with what was heard, or null (nothing caught, a timeout); rejects with
   * `denied` when the doctor refused the microphone.
   */
  listen(opts: { hints: readonly string[] }): Promise<string | null>;
  /** Stops listening now (Skip, Stop listening, a tap on an option). */
  cancel(): void;
}
