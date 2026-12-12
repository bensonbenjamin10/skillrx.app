import { describe, expect, it } from 'vitest';
import { type HeldPicture, mediaNotLiveYet, pictureAssets } from './content-media-issues';
import { ImportImageBody, imagePath, imageVariantWidths, pickImageWidth, picturePath } from './media';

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

  it('carries the doctor\'s pass in the query, encoded', () => {
    expect(picturePath('a'.repeat(64), 640, 'x.y+z')).toBe(`/media/${'a'.repeat(64)}/640.webp?p=x.y%2Bz`);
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
    { id: 'pic', type: 'image', asset, source },
    { id: 'txt', type: 'text' },
  ];
  const held = (over: Partial<HeldPicture> = {}) => (sha: string): HeldPicture | undefined =>
    sha === asset.sha256 ? { ...asset, licence: source.licence, credit: source.credit, tabletBytes: 200_000, ...over } : undefined;

  it('names a pinned picture the library does not hold', () => {
    const [m] = mediaNotLiveYet(blocks);
    expect(m!.index).toBe(0);
    expect(m!.message).toMatch(/not in the media library/);
  });

  it('passes a held picture credited as imported; video and lessons still wait for their views', () => {
    expect(mediaNotLiveYet(blocks, held())).toEqual([]);
    expect(mediaNotLiveYet([{ id: 'v', type: 'video' }])[0]!.message).toMatch(/cannot show video blocks yet/);
  });

  it('a picture held at another size says which size to pin', () => {
    expect(mediaNotLiveYet(blocks, held({ width: 800, height: 600 }))[0]!.message).toMatch(/holds it at 800×600/);
  });

  it('the credit and licence must be the ones the picture was imported with', () => {
    const ms = mediaNotLiveYet(blocks, held({ licence: 'cc-by-sa-4.0', credit: 'Someone else' })).map((m) => m.message);
    expect(ms).toEqual(expect.arrayContaining([expect.stringMatching(/imported under cc-by-sa-4.0/), expect.stringMatching(/credit it was imported with/)]));
  });

  it('a topic over the offline picture budget is refused once, at the topic', () => {
    const many = Array.from({ length: 3 }, (_, i) => ({ id: `p${i}`, type: 'image', asset: { ...asset, sha256: String(i).repeat(64) }, source }));
    const big = (sha: string): HeldPicture => ({ sha256: sha, width: 1600, height: 1200, licence: source.licence, credit: source.credit, tabletBytes: 1.5 * 1024 * 1024 });
    expect(mediaNotLiveYet(many, big).filter((m) => m.index === -1).map((m) => m.message)).toEqual([expect.stringMatching(/4\.5 MB at tablet width/)]);
  });

  it('lists the pictures a document pins', () => {
    expect(pictureAssets([...blocks, { type: 'labelled-image', asset }])).toEqual([asset, asset]);
  });
});
