import { OFFLINE_NOTE, waitingLabel } from './copy';

/**
 * The reader's offline line (board StateReaderOffline): shown while the device is offline, with the answers kept on the
 * device waiting to send. Online, a failed answer shows its own "Couldn't save your answer" instead.
 */
export function readerBanner(online: boolean, waiting: number): string | null {
  if (online) return null;
  return `Offline. ${waiting > 0 ? `${waitingLabel(waiting)}.` : OFFLINE_NOTE}`;
}
