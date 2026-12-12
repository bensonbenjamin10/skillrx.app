import { describe, expect, it } from 'vitest';
import { flagsFor, mediaBlocks, pictureSize, renderContactSheet, type SheetFile } from '../src/contact-sheet-render.ts';

const SHA = 'a'.repeat(64);
/** A PNG header that says 640×480 (enough bytes for the size read). */
const png = (w: number, h: number): Uint8Array => {
  const b = new Uint8Array(32);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const dv = new DataView(b.buffer);
  dv.setUint32(16, w);
  dv.setUint32(20, h);
  return b;
};
const picture = (over: Record<string, unknown> = {}) => ({
  type: 'labelled-image', id: 'b-echo', kind: 'scan', alt: 'Echo, a mass on the mitral valve', caption: 'A vegetation moves.',
  asset: { sha256: SHA, width: 640, height: 480 },
  source: { origin: 'open-licence', licence: 'cc-by-4.0', credit: 'Echo: A. Author, CC BY 4.0', from: 'https://commons.wikimedia.org/x' },
  labels: [{ id: 'l-veg', x: 0.4, y: 0.3, text: 'Vegetation' }, { id: 'l-la', x: 0.3, y: 0.2, text: 'Left <atrium>', card: false }],
  ...over,
});
const files = (w = 640, h = 480) => new Map<string, SheetFile>([[SHA, { mime: 'image/png', bytes: png(w, h) }]]);

describe('contact sheet', () => {
  it('finds media blocks anywhere in the block tree, in reading order', () => {
    const doc = { blocks: [{ type: 'text', id: 't' }, { type: 'case', steps: [{ blocks: [picture()] }] }, { type: 'media-slot', id: 's' }] };
    expect(mediaBlocks(doc).map((b) => b.id)).toEqual(['b-echo', 's']);
  });
  it('reads picture sizes from PNG, GIF and JPEG headers', () => {
    expect(pictureSize(png(1600, 1200))).toEqual({ width: 1600, height: 1200 });
    expect(pictureSize(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x10, 0x00, 0x20, 0x00, 0, 0]))).toEqual({ width: 16, height: 32 });
    const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0, 0, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x01, 0x2c, 0x01, 0x90, 0, 0, 0]);
    expect(pictureSize(jpg)).toEqual({ width: 400, height: 300 });
    expect(pictureSize(new Uint8Array(40))).toBeUndefined();
  });
  it('flags a clean picture with nothing', () => {
    expect(flagsFor(picture(), files().get(SHA))).toEqual([]);
  });
  it('stops on a missing file, a wrong size and an open slot', () => {
    expect(flagsFor(picture(), undefined)[0]).toMatchObject({ level: 'stop' });
    expect(flagsFor(picture(), files(800, 600).get(SHA))[0]?.text).toContain('800×600');
    expect(flagsFor({ type: 'media-slot', id: 's' }, undefined)[0]?.level).toBe('stop');
  });
  it('asks for a look at permission licences, generated pictures and a missing caption', () => {
    const f = files().get(SHA);
    expect(flagsFor(picture({ source: { origin: 'open-licence', licence: 'cc-by-nc-sa-4.0', credit: 'x' } }), f)[0]?.text).toContain('permission');
    expect(flagsFor(picture({ source: { origin: 'generated', licence: 'own', credit: 'Simulated teaching image' } }), f)[0]?.text).toContain('clinician');
    expect(flagsFor(picture({ caption: undefined }), f)[0]).toMatchObject({ level: 'look' });
  });
  it('renders one escaped card per block with numbered pins and counts', () => {
    const doc = { topic: { title: 'IE <test>' }, blocks: [picture(), { type: 'media-slot', id: 's', wants: 'image', brief: 'b', teaches: 't' }] };
    const s = renderContactSheet(doc, files());
    expect(s).toMatchObject({ blocks: 2, stops: 1, looks: 0 });
    expect(s.html).toContain('IE &lt;test&gt;');
    expect(s.html).toContain('Left &lt;atrium&gt; <i>(no card)</i>');
    expect(s.html).toContain('left:40%;top:30%');
    expect(s.html).toContain('data:image/png;base64,');
    expect(s.html).not.toContain('<atrium>');
  });
});
