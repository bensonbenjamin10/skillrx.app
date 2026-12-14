import { type MediaSource, noDerivatives, SIMULATED_CREDIT, type VideoProvider } from '@skillrx/contracts';

/**
 * Pure rules of the media library (ADR-0008 §3, §4; ADR-0024). Where an original may be fetched from, where its bytes
 * are kept, and what an imported picture's source must say to be a whole record.
 */

/**
 * Where a picture may be fetched from by url: any public https address the content head gives (Benson, 14 Dec 2026;
 * ADR-0024). The content head decides the picture; this only says what a web address of a public file looks like, so
 * the import is never pointed at this server's own network. The fetch adapter checks each hop again, and where the
 * name leads. Null: fine; else the reason, in words for the admin.
 */
export function importUrlProblem(url: URL): string | null {
  if (url.protocol !== 'https:') return 'a picture is fetched over https';
  if (url.username || url.password) return 'a picture\'s address carries no user name or password';
  if (url.port) return 'a picture is fetched from the standard https port';
  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  if (host.startsWith('[') || /^\d+(\.\d+){3}$/.test(host)) return 'give the address by its name, not a network address';
  if (!host.includes('.') || /(^|\.)(localhost|local|internal|intranet|lan|home|corp|test|invalid|example|onion|arpa)$/.test(host)) return `${host} is not a public web address`;
  return null;
}

/** Storage keys, content-addressed by the original's sha256, so a key's bytes never change. */
export const originalKey = (sha256: string): string => `media/${sha256}/original`;
export const variantKey = (sha256: string, width: number): string => `media/${sha256}/${width}.webp`;
/** A video's transcript, kept under the video's manifest hash. */
export const transcriptKey = (sha256: string): string => `media/${sha256}/transcript.txt`;

/** One stored size of an image. */
export interface ImageVariant {
  width: number;
  height: number;
  bytes: number;
}

export type MediaKind = 'image' | 'video';
export type MediaStatus = 'ready' | 'processing' | 'unavailable';

export interface MediaRecord {
  id: string;
  kind: MediaKind;
  status: MediaStatus;
  sha256: string;
  width: number | null;
  height: number | null;
  bytes: number;
  contentType: string;
  variants: ImageVariant[];
  provenance: MediaSource;
  /** A video's host, the host's id, its title and length; null for a picture. */
  provider: VideoProvider | null;
  providerRef: string | null;
  title: string | null;
  durationSec: number | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * What a picture's recorded source must say to be whole, checked at import (the same pairs the note's validator
 * checks, ADR-0008 §3). None of these turns a picture away for its licence: that is the content head's call (ADR-0024).
 */
export function pictureSourceProblem(s: MediaSource): string | null {
  if (s.licence === 'youtube-embed' || s.origin === 'youtube') return 'youtube-embed is only for a video';
  if (s.licence === 'agreement' && !s.agreement) return 'an agreement licence names the agreement';
  if (s.licence !== 'agreement' && s.agreement) return 'only an agreement licence names an agreement';
  if (s.origin === 'redrawn' && !s.redrawnFrom) return 'a redrawn picture says what it was redrawn from';
  if (noDerivatives(s.licence) && (s.origin === 'redrawn' || s.origin === 'generated')) return 'a no-derivatives picture is shown as it is';
  if (s.origin === 'generated' && s.licence !== 'own') return 'a generated picture is our own (licence own)';
  if (s.origin === 'generated' && !SIMULATED_CREDIT.test(s.credit)) return 'a generated picture\'s credit says "Simulated"';
  return null;
}

/** The weight of the size a tablet loads: the largest stored size no wider than 1280 (else the smallest). */
export const tabletBytes = (variants: ImageVariant[]): number => {
  const fit = variants.filter((v) => v.width <= 1280);
  const pick = fit.length ? fit.reduce((a, b) => (b.width > a.width ? b : a)) : variants.reduce((a, b) => (b.width < a.width ? b : a), variants[0]!);
  return pick?.bytes ?? 0;
};
