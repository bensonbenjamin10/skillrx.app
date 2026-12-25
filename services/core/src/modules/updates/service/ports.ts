import type { FoundItem } from '../domain/model';

/** Where new things are found for a specialty: WHO, ICMR, the FDA, PubMed. One source down never hides the others. */
export interface NewsFeeds {
  /** What was published since `since`, newest first, and the sources that did not answer. */
  latest(specialtyId: string, since: Date): Promise<{ items: FoundItem[]; silent: string[] }>;
}
export const NEWS_FEEDS = Symbol('NEWS_FEEDS');

/** An original as plain text: a web page, a PDF, or PubMed's record. Null when it could not be opened or holds no words. */
export interface Originals {
  read(url: string): Promise<string | null>;
}
export const ORIGINALS = Symbol('ORIGINALS');
