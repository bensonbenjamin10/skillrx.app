import { extractText, getDocumentProxy } from 'unpdf';
import type { Originals } from '../../modules/updates';
import { log } from '../../platform/log';
import { patient, type ReadPublic, readPublic, textOf } from './fetch-text';
import { htmlText, inside, oneLine, tidy } from './html-text';

/** A guideline's PDF is a few MB, its figures included. A page of words is far smaller. */
const MAX_BYTES = 30 * 1024 * 1024;
const MAX_PAGE_BYTES = 8 * 1024 * 1024;
const MAX_CHARS = 900_000;
/** Fewer characters than this is a wall ("turn on JavaScript"), not a document. */
const LEAST_CHARS = 200;

const PUBMED = /^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)\/?$/;

/** The original as words (ADR-0038 §4): a web page, a PDF, or PubMed's record by its number, with the full paper where it is free. */
export class WebOriginals implements Originals {
  /** `pauseMs`: tests need no pause. */
  constructor(
    private readonly get: ReadPublic = readPublic,
    private readonly pauseMs?: number,
  ) {}

  async read(url: string): Promise<string | null> {
    try {
      const pmid = PUBMED.exec(url)?.[1];
      const text = pmid ? await this.paper(pmid) : await this.page(url);
      return text.length >= LEAST_CHARS ? text.slice(0, MAX_CHARS) : null;
    } catch (e) {
      log.warn('UPDATE_ORIGINAL_UNREAD', 'an original could not be opened', { host: URL.canParse(url) ? new URL(url).hostname : 'none', why: e instanceof Error ? e.message.slice(0, 120) : 'unknown' });
      return null;
    }
  }

  /** The abstract, then the paper itself where PubMed Central gives it to machines. Without it the abstract still stands. */
  private async paper(pmid: string): Promise<string> {
    const record = textOf(await patient(this.get, pubmedRecords([pmid]), MAX_PAGE_BYTES, this.pauseMs));
    const abstract = abstractsText(record);
    const pmc = pmcOf(record);
    if (!pmc) return abstract;
    try {
      const full = paperText(textOf(await patient(this.get, pmcPaper(pmc), MAX_PAGE_BYTES, this.pauseMs)));
      if (!full) return abstract;
      log.info('UPDATE_PAPER_READ', `the full paper of ${pmid}`, { chars: full.length });
      return `${abstract}\n\n${full}`;
    } catch (e) {
      log.warn('UPDATE_PAPER_UNREAD', `the full paper of ${pmid} could not be opened: its abstract is used`, { why: e instanceof Error ? e.message.slice(0, 120) : 'unknown' });
      return abstract;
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

const pmcPaper = (id: string): string => `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&retmode=xml&id=${id}`;

/** The paper's own number in PubMed Central. The papers it cites have theirs in the same record, after its own list. */
const pmcOf = (record: string): string | null => /IdType="pmc">PMC(\d+)</.exec(record.split('<ReferenceList>')[0]!)?.[1] ?? null;

/**
 * A paper's words from PubMed Central: its body, and the tables some papers keep after it. Reference numbers are taken
 * out, so that a sentence reads, and is quoted, as it was written; a study named by its authors stays. Never the body
 * of a letter or a review that travels with the paper. Empty where the publisher gives only the abstract.
 */
export function paperText(xml: string): string {
  const paper = xml.split(/<(?:sub-article|response)[\s>]/)[0]!;
  // A formula is given twice, for people and for TeX. One given in TeX alone is all there is of it.
  const own = paper.includes('<mml:math') ? paper.replace(/<tex-math[^<>]{0,200}>[^<]*<\/tex-math>/g, ' ') : paper;
  return ['body', 'floats-group']
    .flatMap((part) => inside(own, part).slice(0, 1))
    .map((p) => htmlText(p.replace(CITED, '').replace(/\[\s?\]|\(\s?\)/g, '').replace(/<sup>([\d+−-]{1,6})<\/sup>/g, (_, n: string) => raised(n)).replace(/<\/(title|caption|label)>/g, '</p>')))
    .join('\n\n');
}
/** One reference number or a run of them ("1,3–5"), raised or not. */
const ONE = String.raw`(?:<sup>)?<xref [^<>]{0,120}ref-type="bibr"[^<>]{0,120}>(?:<sup>)?[\d\s,;–-]{1,20}(?:</sup>)?</xref>(?:</sup>)?`;
const CITED = new RegExp(`(?:<sup>)?${ONE}(?:(?:</?sup>|[\\s,;–-]){0,6}${ONE})*(?:</sup>)?`, 'g');
/** 10⁹, not "10 9". */
const RAISED: Record<string, string> = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', '−': '⁻' };
const raised = (n: string): string => [...n].map((c) => RAISED[c]).join('');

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
