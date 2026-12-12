import { describe, expect, it } from 'vitest';
import { mediaNotLiveYet, pictureAssets, pictureKey } from './content-media-issues';
import { ImportImageBody, imagePath, imageVariantWidths, pickImageWidth } from './media';

const source = { origin: 'open-licence', title: 'Janeway lesions', licence: 'cc-by-4.0', credit: 'A. Author, CC BY 4.0', retrievedAt: '2026-12-12' } as const;

describe('image sizes', () => {
  it('stores each standard width below the original, then the original capped at 1920, never upscaled', () => {
    expect(imageVariantWidths(640)).toEqual([640]);
    expect(imageVariantWidths(1000)).toEqual([640, 1000]);
    expect(imageVariantWidths(1280)).toEqual([640, 1280]);
    expect(imageVariantWidths(4000)).toEqual([640, 1280, 1920]);
    expect(imageVariantWidths(500)).toEqual([500]);
  });

  it('loads the smallest size that covers the box at the screen scale, else the largest', () => {
    expect(pickImageWidth(4000, 360, 2)).toBe(1280);
    expect(pickImageWidth(4000, 300, 2)).toBe(640);
    expect(pickImageWidth(4000, 1200, 2)).toBe(1920);
    expect(pickImageWidth(1000, 800, 1)).toBe(1000);
  });

  it('serves a size at a path named by the hash', () => {
    expect(imagePath('a'.repeat(64), 640)).toBe(`/media/${'a'.repeat(64)}/640.webp`);
  });
});

describe('ImportImageBody', () => {
  it('takes exactly one of url and data', () => {
    expect(ImportImageBody.safeParse({ url: 'https://upload.wikimedia.org/x.jpg', source }).success).toBe(true);
    expect(ImportImageBody.safeParse({ data: 'aGVsbG8=', source }).success).toBe(true);
    expect(ImportImageBody.safeParse({ source }).success).toBe(false);
    expect(ImportImageBody.safeParse({ url: 'https://upload.wikimedia.org/x.jpg', data: 'aGVsbG8=', source }).success).toBe(false);
  });

  it('refuses a plain-http url and unknown keys', () => {
    expect(ImportImageBody.safeParse({ url: 'http://upload.wikimedia.org/x.jpg', source }).success).toBe(false);
    expect(ImportImageBody.safeParse({ url: 'https://upload.wikimedia.org/x.jpg', source, extra: 1 }).success).toBe(false);
  });
});

describe('mediaNotLiveYet with the library', () => {
  const asset = { sha256: 'b'.repeat(64), width: 1600, height: 1200 };
  const blocks = [
    { id: 'pic', type: 'image', asset },
    { id: 'txt', type: 'text' },
  ];

  it('names a pinned picture the library does not hold', () => {
    const [m] = mediaNotLiveYet(blocks);
    expect(m!.index).toBe(0);
    expect(m!.message).toMatch(/not in the media library/);
  });

  it('still refuses a held picture while the app cannot show pictures', () => {
    const held = new Set([pictureKey(asset)]);
    const [m] = mediaNotLiveYet(blocks, (a) => held.has(pictureKey(a)));
    expect(m!.message).toMatch(/cannot show image blocks yet/);
  });

  it('a picture held at another size is not held', () => {
    const held = new Set([pictureKey({ ...asset, width: 800, height: 600 })]);
    expect(mediaNotLiveYet(blocks, (a) => held.has(pictureKey(a)))[0]!.message).toMatch(/not in the media library/);
  });

  it('lists the pictures a document pins', () => {
    expect(pictureAssets([...blocks, { type: 'labelled-image', asset }])).toEqual([asset, asset]);
  });
});
