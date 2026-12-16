/**
 * Where the ink queue is kept on this device (R1-168, review H1): a folder per doctor of small named files, the index
 * and one body per change. The app owns this port; the device's file system sits behind it in `disk.native.ts`
 * (`expo-file-system`, the phone and tablet) and the browser's localStorage in `disk.ts` (the web, where only Delete and
 * Keep it are queued).
 */
export interface InkDisk {
  /** The doctors with ink kept on this device. */
  doctors: () => Promise<string[]>;
  /** The names kept for this doctor (an interrupted write may leave `<name>.tmp`). */
  names: (doctorId: string) => Promise<string[]>;
  /** The value, or null when there is none. Throws when it is there but cannot be read. */
  read: (doctorId: string, name: string) => Promise<string | null>;
  /** Writes the whole value or, on failure, leaves the old one (a temp file moved over it); throws on failure. */
  write: (doctorId: string, name: string, raw: string) => Promise<void>;
  remove: (doctorId: string, name: string) => Promise<void>;
  /** Deletes everything kept for this doctor. */
  forget: (doctorId: string) => Promise<void>;
}
