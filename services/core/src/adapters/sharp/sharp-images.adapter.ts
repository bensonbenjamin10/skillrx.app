import sharp from 'sharp';
import type { ImageInfo, ImageTools } from '../../modules/content';

const TYPES: Readonly<Record<string, string>> = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
/** Refuse decompression bombs: 50 megapixels is far past any figure we print. */
const LIMIT_INPUT_PIXELS = 50_000_000;

/** Image work with sharp (libvips): size, orientation and WebP sizes. https://sharp.pixelplumbing.com/api-output#webp */
export class SharpImages implements ImageTools {
  async probe(bytes: Uint8Array): Promise<ImageInfo | null> {
    try {
      const m = await sharp(bytes, { limitInputPixels: LIMIT_INPUT_PIXELS }).metadata();
      if (!m.width || !m.height || !m.format) return null;
      // EXIF orientations 5–8 turn the picture a quarter: as shown, width and height swap.
      const turned = (m.orientation ?? 1) >= 5;
      return { width: turned ? m.height : m.width, height: turned ? m.width : m.height, contentType: TYPES[m.format] ?? null };
    } catch {
      return null;
    }
  }

  async webp(bytes: Uint8Array, width: number): Promise<{ bytes: Uint8Array; width: number; height: number }> {
    const { data, info } = await sharp(bytes, { limitInputPixels: LIMIT_INPUT_PIXELS })
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 82, effort: 4 })
      .toBuffer({ resolveWithObject: true });
    return { bytes: new Uint8Array(data), width: info.width, height: info.height };
  }
}
