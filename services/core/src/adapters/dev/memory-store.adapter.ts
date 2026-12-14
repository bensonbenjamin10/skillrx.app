import type { ObjectStore, StoredObject } from '../../modules/content';

/** A bucket in memory, for local development and tests (APP_ENV=local with no STORAGE_S3_*). Lost on restart. */
export class MemoryStore implements ObjectStore {
  readonly objects = new Map<string, StoredObject>();

  async put(key: string, bytes: Uint8Array, contentType: string): Promise<void> {
    this.objects.set(key, { bytes: new Uint8Array(bytes), contentType });
  }

  async get(key: string): Promise<StoredObject | null> {
    return this.objects.get(key) ?? null;
  }

  async delete(key: string): Promise<void> {
    this.objects.delete(key);
  }

  /** Nothing outside this process can open it: Listen serves its bytes through the local-only byte route instead. */
  async signedGetUrl(): Promise<string | null> {
    return null;
  }
}
