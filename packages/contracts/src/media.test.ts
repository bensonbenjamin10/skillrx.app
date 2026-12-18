import { describe, expect, it } from 'vitest';
import { type HeldPicture, type HeldVideo, mediaNotLiveYet, pictureAssets, videoPins } from './content-media-issues';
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
  const held = (over: Partial<HeldPicture> = {}) => ({
    picture: (sha: string): HeldPicture | undefined =>
      sha === asset.sha256 ? { ...asset, licence: source.licence, credit: source.credit, tabletBytes: 200_000, ...over } : undefined,
  });

  it('names a pinned picture the library does not hold', () => {
    const [m] = mediaNotLiveYet(blocks);
    expect(m!.index).toBe(0);
    expect(m!.message).toMatch(/not in the media library/);
  });

  it('passes a held picture credited as imported, and an active lesson (the reader draws it, ADR-0012)', () => {
    expect(mediaNotLiveYet(blocks, held())).toEqual([]);
    expect(mediaNotLiveYet([{ id: 'l', type: 'active-lesson' }])).toEqual([]);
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
    expect(mediaNotLiveYet(many, { picture: big }).filter((m) => m.index === -1).map((m) => m.message)).toEqual([expect.stringMatching(/4\.5 MB at tablet width/)]);
  });

  it('lists the pictures a document pins', () => {
    expect(pictureAssets([...blocks, { type: 'labelled-image', asset }])).toEqual([asset, asset]);
  });
});

describe('mediaNotLiveYet with a pinned video', () => {
  const pin = { id: 'ie-echo', sha256: 'c'.repeat(64) };
  const video = { id: 'v', type: 'video', video: pin, durationSec: 372, source };
  const held = (over: Partial<HeldVideo> = {}) => ({
    video: (sha: string): HeldVideo | undefined =>
      sha === pin.sha256 ? { id: pin.id, sha256: pin.sha256, status: 'ready', durationSec: 373, licence: source.licence, credit: source.credit, ...over } : undefined,
  });
  const messages = (h: ReturnType<typeof held> | undefined) => mediaNotLiveYet([video], h).map((m) => m.message);

  it('passes a ready video of the same length (within 2 s), credited as imported', () => {
    expect(messages(held())).toEqual([]);
  });

  it('refuses a video the library does not hold, holds under another id, or has still processing', () => {
    expect(messages(undefined)).toEqual([expect.stringMatching(/not in the media library; import it first \(import_video\)/)]);
    expect(messages(held({ id: 'other' }))).toEqual([expect.stringMatching(/holds that manifest as other/)]);
    expect(messages(held({ status: 'processing' }))).toEqual([expect.stringMatching(/still processing/)]);
    expect(messages(held({ status: 'unavailable' }))).toEqual([expect.stringMatching(/no longer available on its host/)]);
  });

  it('refuses a length, licence or credit that differs from the import', () => {
    expect(messages(held({ durationSec: 380 }))).toEqual([expect.stringMatching(/runs 372 s; the library measured 380 s/)]);
    expect(messages(held({ licence: 'own', credit: 'X' }))).toEqual([expect.stringMatching(/imported under own/), expect.stringMatching(/credit it was imported with is "X"/)]);
  });

  it('lists the videos a document pins', () => {
    expect(videoPins([video, { type: 'image' }])).toEqual([pin]);
  });

  it('a part (R1-105): the block says where it sits exactly as held; a whole video says nothing; a YouTube part has no chapters', () => {
    const part = { from: 760, to: 828, sourceSec: 2880 };
    const at = (b: object, h: Partial<HeldVideo>) => mediaNotLiveYet([{ ...video, durationSec: 68, ...b }], held({ durationSec: 68, ...h })).map((m) => m.message);
    expect(at({ part }, { part, provider: 'youtube' })).toEqual([]);
    expect(at({}, { part, provider: 'youtube' })).toEqual([expect.stringMatching(/is a part of a lecture; add "part": \{ "from": 760, "to": 828, "sourceSec": 2880 \}/)]);
    expect(at({ part: { ...part, to: 829 } }, { part })).toEqual([expect.stringMatching(/runs from 760 s to 829 s of 2880 s; the library holds .* from 760 s to 828 s of 2880 s/)]);
    expect(at({ part }, { part: null })).toEqual([expect.stringMatching(/is a whole video, so leave "part" out/)]);
    const chapters = [{ id: 'c1', from: 0, to: 30, title: 'Apex' }];
    expect(at({ part, chapters }, { part, provider: 'youtube' })).toEqual([expect.stringMatching(/YouTube lecture.*leave its chapters out/)]);
    expect(at({ part, chapters }, { part, provider: 'cloudflare-stream' })).toEqual([]);
  });
});
