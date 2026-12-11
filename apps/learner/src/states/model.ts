import { OFFLINE_READING, waitingLabel } from './copy';

export interface Banner {
  title: string;
  body: string;
  chip?: string;
}

/**
 * The reader's offline card (board "States", Offline · reading): shown while the device is offline, with the answers
 * kept on the device waiting to sync. Online, a failed answer shows its own "Couldn't save your answer" instead.
 */
export function readerBanner(online: boolean, waiting: number): Banner | null {
  if (online) return null;
  return { ...OFFLINE_READING, ...(waiting > 0 ? { chip: waitingLabel(waiting) } : {}) };
}
