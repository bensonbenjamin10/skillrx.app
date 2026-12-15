import type { Provider } from '@nestjs/common';
import { ENV, type Env } from '../config/env';
import { BUCKET_SETUP, type BucketSetup, IMAGE_TOOLS, type ObjectStore, OBJECT_STORE, REMOTE_FILES, VIDEO_HOSTS, type VideoHosts } from '../modules/content';
import { StreamVideoHost } from './cloudflare-stream/stream-video.adapter';
import { MemoryStore } from './dev/memory-store.adapter';
import { S3Store } from './s3/s3-store.adapter';
import { SharpImages } from './sharp/sharp-images.adapter';
import { VimeoVideoHost } from './vimeo/vimeo-video.adapter';
import { FetchRemoteFiles } from './web/remote-files.adapter';
import { YouTubeVideoHost } from './youtube/youtube-video.adapter';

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
/** The bucket's own setup (R1-182): the S3 store itself when one is bound; null for the in-memory bucket or none. */
export const bucketSetupFor = (store: ObjectStore | null): BucketSetup | null => (store instanceof S3Store ? store : null);
export const bucketSetupProvider: Provider = { provide: BUCKET_SETUP, inject: [OBJECT_STORE], useFactory: bucketSetupFor };
export const imageToolsProvider: Provider = { provide: IMAGE_TOOLS, useValue: new SharpImages() };
export const remoteFilesProvider: Provider = { provide: REMOTE_FILES, useValue: new FetchRemoteFiles() };

/** Video hosts: YouTube always (no key); Stream and Vimeo when their keys are set, else absent (DEPENDENCY_UNAVAILABLE). */
export const videoHostsFor = (env: Env): VideoHosts => ({
  youtube: new YouTubeVideoHost(),
  ...(env.CLOUDFLARE_ACCOUNT_ID && env.CLOUDFLARE_STREAM_API_TOKEN && env.CLOUDFLARE_STREAM_CUSTOMER_CODE && env.CLOUDFLARE_STREAM_SIGNING_KEY_ID && env.CLOUDFLARE_STREAM_SIGNING_KEY_PEM
    ? {
        'cloudflare-stream': new StreamVideoHost({
          accountId: env.CLOUDFLARE_ACCOUNT_ID,
          apiToken: env.CLOUDFLARE_STREAM_API_TOKEN,
          customerCode: env.CLOUDFLARE_STREAM_CUSTOMER_CODE,
          signingKeyId: env.CLOUDFLARE_STREAM_SIGNING_KEY_ID,
          signingKeyPem: env.CLOUDFLARE_STREAM_SIGNING_KEY_PEM,
        }),
      }
    : {}),
  ...(env.VIMEO_ACCESS_TOKEN ? { vimeo: new VimeoVideoHost(env.VIMEO_ACCESS_TOKEN) } : {}),
});
export const videoHostsProvider: Provider = { provide: VIDEO_HOSTS, inject: [ENV], useFactory: videoHostsFor };
