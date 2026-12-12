import type { Provider } from '@nestjs/common';
import { ENV, type Env } from '../config/env';
import { IMAGE_TOOLS, type ObjectStore, OBJECT_STORE, REMOTE_FILES } from '../modules/content';
import { MemoryStore } from './dev/memory-store.adapter';
import { S3Store } from './s3/s3-store.adapter';
import { SharpImages } from './sharp/sharp-images.adapter';
import { FetchRemoteFiles } from './web/remote-files.adapter';

/**
 * The media bucket: an S3-compatible store when STORAGE_S3_* is set; in memory for APP_ENV=local without it; else
 * none, and picture imports answer DEPENDENCY_UNAVAILABLE (boot never fails for it).
 */
export const objectStoreFor = (env: Env): ObjectStore | null => {
  if (env.STORAGE_S3_ENDPOINT && env.STORAGE_S3_BUCKET && env.STORAGE_S3_ACCESS_KEY_ID && env.STORAGE_S3_SECRET_ACCESS_KEY)
    return new S3Store({
      endpoint: env.STORAGE_S3_ENDPOINT,
      bucket: env.STORAGE_S3_BUCKET,
      region: env.STORAGE_S3_REGION,
      accessKeyId: env.STORAGE_S3_ACCESS_KEY_ID,
      secretAccessKey: env.STORAGE_S3_SECRET_ACCESS_KEY,
      urlStyle: env.STORAGE_S3_URL_STYLE,
    });
  return env.APP_ENV === 'local' ? new MemoryStore() : null;
};

export const objectStoreProvider: Provider = { provide: OBJECT_STORE, inject: [ENV], useFactory: objectStoreFor };
export const imageToolsProvider: Provider = { provide: IMAGE_TOOLS, useValue: new SharpImages() };
export const remoteFilesProvider: Provider = { provide: REMOTE_FILES, useValue: new FetchRemoteFiles() };
