import { type MediaSource, noDerivatives, SIMULATED_CREDIT, type VideoProvider } from '@skillrx/contracts';

/**
 * Pure rules of the media library (ADR-0008 §3, §4). Where an original may be fetched from, where its bytes are kept,
 * and which licences an imported picture may carry.
 */

/**
 * Hosts an image may be imported from by url: open-licence sources with stable file urls. Anything else (a licensed
 * book's figure, our own drawing) comes in as bytes, under the licence the admin states.
 */
export const IMPORT_HOSTS = ['upload.wikimedia.org', 'commons.wikimedia.org', 'pmc.ncbi.nlm.nih.gov', 'www.ncbi.nlm.nih.gov', 'cdn.ncbi.nlm.nih.gov', 'europepmc.org', 'pmc-oa-opendata.s3.amazonaws.com'] as const;

export const importHostAllowed = (host: string): boolean => (IMPORT_HOSTS as readonly string[]).includes(host.toLowerCase());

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

/** A picture's licence, checked at import (the same pairs the note's validator checks, ADR-0008 §3). */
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
