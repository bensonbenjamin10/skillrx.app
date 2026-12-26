import type { FoundItem } from '../../modules/updates';
import { type ReadPublic, textOf } from './fetch-text';
import { htmlText, inside, oneLine, unescapeHtml } from './html-text';

/** One place new things are published. `latest` throws when it cannot be read. */
export interface Source {
  name: string;
  latest(specialtyId: string, since: string, get: ReadPublic): Promise<FoundItem[]>;
  /** The best of a longer time, where the newest few would not tell it. Without it, `latest` is asked. */
  best?(specialtyId: string, since: string, get: ReadPublic): Promise<FoundItem[]>;
}

const MB = 1024 * 1024;
export const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const dayOf = (v: string | number): string | null => {
  const at = new Date(v);
  return Number.isNaN(at.getTime()) ? null : at.toISOString().slice(0, 10);
};
const absolute = (href: string, base: string): string | null => {
  const h = unescapeHtml(href).trim();
  if (!URL.canParse(h, base)) return null;
  const u = new URL(h, base);
  u.protocol = 'https:';
  return u.href;
};

interface WhoItem { Title?: string; PublicationDateAndTime?: string; UrlName?: string; DownloadUrl?: string; Tag?: string; Overview?: string }
/** WHO's publications list, newest first. Its API cannot filter by kind, so guidance is picked here. */
const whoList = async (query: string, since: string, get: ReadPublic): Promise<FoundItem[]> => {
  const url = `https://www.who.int/api/hubs/publications?sf_culture=en&$orderby=PublicationDateAndTime%20desc&$top=60&$select=Title,PublicationDateAndTime,UrlName,DownloadUrl,Tag,Overview${query}`;
  const body = JSON.parse(textOf(await get(url, 4 * MB))) as { value?: WhoItem[] };
  return (body.value ?? []).flatMap((p) => {
    const on = p.PublicationDateAndTime ? dayOf(p.PublicationDateAndTime) : null;
    if (!p.Title || !p.UrlName || !on || on < since || !/guideline|guidance/i.test(`${p.Tag ?? ''} ${p.Title}`)) return [];
    return [{ sourceName: 'WHO', url: `https://www.who.int/publications/i/item/${encodeURIComponent(p.UrlName)}`, textUrl: p.DownloadUrl ? absolute(p.DownloadUrl, 'https://iris.who.int') : null, title: clip(oneLine(p.Title), 240), snippet: clip(oneLine(p.Overview ?? ''), 900), publishedOn: on, india: false }];
  });
};
export const who: Source = {
  name: 'WHO',
  latest: (_s, since, get) => whoList('', since, get),
  /** A year holds hundreds of publications: those named a guideline are asked for. It is slow to answer, so it is asked twice. */
  best: (_s, since, get) => {
    const ask = () => whoList(`&$filter=contains(Title,'guideline')%20and%20PublicationDateAndTime%20gt%20${since}T00:00:00Z`, since, get);
    return ask().catch(ask);
  },
};

/** ICMR's guidelines page: a title and its PDF, whose name starts with when it was put up. */
export const icmr: Source = {
  name: 'ICMR',
  async latest(_s, since, get) {
    const html = textOf(await get('https://www.icmr.gov.in/guidelines', 4 * MB));
    return inside(html, 'tr').flatMap((row) => {
      const href = /href="([^"]*uploads\/Guidelines\/(\d{10})_[^"]+\.pdf)"/i.exec(row);
      const on = href ? dayOf(Number(href[2]) * 1000) : null;
      const title = oneLine(inside(row, 'td').map((c) => oneLine(c)).sort((a, b) => b.length - a.length)[0] ?? '').replace(/\s*(view|download)\b.*$/i, '');
      const url = href ? absolute(href[1]!.replace(/ /g, '%20'), 'https://www.icmr.gov.in/') : null;
      return url && on && on >= since && title.length > 8 ? [{ sourceName: 'ICMR', url, textUrl: null, title: clip(title, 240), snippet: '', publishedOn: on, india: true }] : [];
    });
  },
};

/** The FDA's cancer and blood approvals, each with what was approved and on what evidence. */
export const fdaCancer: Source = {
  name: 'FDA cancer approvals',
  async latest(specialtyId, since, get) {
    if (specialtyId !== 'radiation-oncology' && specialtyId !== 'general-medicine') return [];
    const html = textOf(await get('https://www.fda.gov/drugs/resources-information-approved-drugs/oncology-cancerhematologic-malignancies-approval-notifications', 6 * MB));
    return inside(html, 'tr').flatMap((row) => {
      const [link, what, when] = inside(row, 'td');
      const href = /href="([^"]+)"/.exec(link ?? '')?.[1];
      const url = href ? absolute(href, 'https://www.fda.gov') : null;
      const d = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(when ?? '');
      const on = d ? dayOf(`${d[3]}-${d[1]!.padStart(2, '0')}-${d[2]!.padStart(2, '0')}`) : null;
      return url && on && on >= since ? [{ sourceName: 'FDA', url, textUrl: null, title: clip(oneLine(link!), 240), snippet: clip(oneLine(what ?? ''), 900), publishedOn: on, india: false }] : [];
    });
  },
};

/** What the FDA did, by its own heading. Its feed is mostly pages touched up and letters to sellers: those are left out. */
const FDA_NEWS = /\bFDA\b.*\b(approv|grants|warn|requir|add|alert|author|recommend|limit|remov)|\b(boxed warning|safety communication|risk of|label(l)?ing change)/i;
/** The FDA's drug news: approvals and safety. Cancer approvals come from their own list. */
export const fda: Source = {
  name: 'FDA',
  async latest(_s, since, get) {
    const xml = textOf(await get('https://www.fda.gov/about-fda/contact-fda/stay-informed/rss-feeds/drugs/rss.xml', 4 * MB));
    return inside(xml, 'item').flatMap((i) => {
      const url = absolute(oneLine(inside(i, 'link')[0] ?? ''), 'https://www.fda.gov');
      const on = dayOf(oneLine(inside(i, 'pubDate')[0] ?? ''));
      const title = oneLine(unescapeHtml(inside(i, 'title')[0] ?? ''));
      return url && on && on >= since && FDA_NEWS.test(title) ? [{ sourceName: 'FDA', url, textUrl: null, title: clip(title, 240), snippet: clip(htmlText(unescapeHtml(inside(i, 'description')[0] ?? '')).replace(/\s+/g, ' '), 900), publishedOn: on, india: false }] : [];
    });
  },
};
