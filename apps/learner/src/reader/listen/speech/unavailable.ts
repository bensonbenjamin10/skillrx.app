import type { SpeechRecognizer } from './port';

/** The recogniser while none is installed (R1-162): never available, so every check is answered by tap. */
export const unavailableRecognizer: SpeechRecognizer = {
  available: () => false,
  listen: async () => null,
  cancel: () => {},
};
