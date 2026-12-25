import { extractText, getDocumentProxy } from 'unpdf';
import type { Originals } from '../../modules/updates';
import { log } from '../../platform/log';
import { type ReadPublic, readPublic, textOf } from './fetch-text';
import { htmlText, inside, oneLine, tidy } from './html-text';

/** A guideline's PDF is a few MB, its figures included. A page of words is far smaller. */
const MAX_BYTES = 30 * 1024 * 1024;
const MAX_PAGE_BYTES = 8 * 1024 * 1024;
const MAX_CHARS = 900_000;
/** Fewer characters than this is a wall ("turn on JavaScript"), not a document. */
const LEAST_CHARS = 200;

const PUBMED = /^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)\/?$/;

/** The original as words (ADR-0038 §4): a web page, a PDF, or PubMed's record by its number (its page is not for machines). */
export class WebOriginals implements Originals {
  constructor(private readonly get: ReadPublic = readPublic) {}

  async read(url: string): Promise<string | null> {
    try {
      const pmid = PUBMED.exec(url)?.[1];
      const text = pmid ? abstractsText(textOf(await this.get(pubmedRecords([pmid]), MAX_PAGE_BYTES))) : await this.page(url);
      return text.length >= LEAST_CHARS ? text.slice(0, MAX_CHARS) : null;
    } catch (e) {
      log.warn('UPDATE_ORIGINAL_UNREAD', 'an original could not be opened', { host: URL.canParse(url) ? new URL(url).hostname : 'none', why: e instanceof Error ? e.message.slice(0, 120) : 'unknown' });
      return null;
    }
  }

  private async page(url: string): Promise<string> {
    const bytes = await this.get(url, MAX_BYTES);
    if (textOf(bytes.subarray(0, 1024)).includes('%PDF-')) {
      const pdf = await getDocumentProxy(new Uint8Array(bytes));
      try {
        return tidy((await extractText(pdf, { mergePages: true })).text);
      } finally {
        await pdf.cleanup();
      }
    }
    if (bytes.length > MAX_PAGE_BYTES) throw new Error('a page longer than any we read');
    return htmlText(textOf(bytes));
  }
}

export const pubmedRecords = (ids: readonly string[]): string => `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&retmode=xml&id=${ids.join(',')}`;

/** A record's title, journal and abstract, its parts under their labels. */
export function abstractsText(xml: string): string {
  return inside(xml, 'PubmedArticle')
    .map((a) => {
      const parts = [...a.matchAll(/<AbstractText(\s[^>]*)?>([\s\S]*?)<\/AbstractText>/g)].map((m) => {
        const label = /Label="([^"]+)"/.exec(m[1] ?? '')?.[1];
        return `${label ? `${label}: ` : ''}${oneLine(m[2]!)}`;
      });
      return [oneLine(inside(a, 'ArticleTitle')[0] ?? ''), oneLine(inside(a, 'Title')[0] ?? ''), ...parts].filter(Boolean).join('\n');
    })
    .join('\n\n');
}
