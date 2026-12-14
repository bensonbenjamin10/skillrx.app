import { readFileSync } from 'node:fs';

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- a content pack as written

/**
 * A pilot content pack (`content/medicine/<name>.json`) as written, less the concepts it declares. A concept has one
 * live home (ADR-0025), and suites publish copies of the same pack under their own slugs in one database, so a copy
 * that declared them would be refused at sign-off. Its links stay and read as plain text.
 */
export const pack = (name: string): Json => {
  const { concepts: _concepts, ...d } = JSON.parse(readFileSync(new URL(`../../../../content/medicine/${name}.json`, import.meta.url), 'utf8')) as Json;
  return d;
};

const PICTURES = new Set(['image', 'labelled-image']);

/**
 * The packs pin pictures that live in staging's media library, not in a test database. A suite about the path or the
 * Library, not media, imports a pack without its picture blocks and the cards drawn from them.
 */
export const withoutPictures = (d: Json): Json => {
  const gone = new Set((d.blocks as Json[]).filter((b) => PICTURES.has(b.type as string)).map((b) => b.id as string));
  return { ...d, blocks: (d.blocks as Json[]).filter((b) => !gone.has(b.id as string)), cards: (d.cards as Json[]).filter((c) => !gone.has(c.sourceBlockId as string)) };
};
