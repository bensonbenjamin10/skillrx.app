import type { SpeechRecognizer } from './port';
import { unavailableRecognizer } from './unavailable';

/** The one place the app picks its recogniser (the composition root for speech): none is installed yet. */
export const recognizer: SpeechRecognizer = unavailableRecognizer;
