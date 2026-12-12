import { describe, expect, it } from 'vitest';
import { pictureBox, pictureUrl } from './pictureUrl';

const asset = { sha256: 'a'.repeat(64), width: 2400, height: 1600 };

describe('pictureUrl', () => {
  it('asks for the smallest stored size that covers the box at the screen scale', () => {
    expect(pictureUrl(asset, 358, 3, 'P')).toMatch(new RegExp(`/media/${'a'.repeat(64)}/1280\\.webp\\?p=P$`));
    expect(pictureUrl(asset, 300, 2, 'P')).toMatch(/\/640\.webp\?p=P$/);
    expect(pictureUrl(asset, 620, 2, 'P')).toMatch(/\/1280\.webp\?p=P$/);
    expect(pictureUrl(asset, 1200, 2, 'P')).toMatch(/\/1920\.webp\?p=P$/);
  });

  it('keeps the picture\'s shape', () => {
    expect(pictureBox(asset, 358)).toEqual({ width: 358, height: 239 });
    expect(pictureBox({ ...asset, width: 1000, height: 3000 }, 600, 750)).toEqual({ width: 250, height: 750 });
  });
});
