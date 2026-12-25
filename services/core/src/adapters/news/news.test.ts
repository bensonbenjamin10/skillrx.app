import { describe, expect, it } from 'vitest';
import { PublicFeeds } from './feeds.adapter';
import { htmlText, inside } from './html-text';
import { WebOriginals } from './originals.adapter';

const PUBMED = `<PubmedArticleSet><PubmedArticle><MedlineCitation><PMID Version="1">42</PMID><Article><Journal><Title>The New England journal of medicine</Title><ISOAbbreviation>N Engl J Med</ISOAbbreviation></Journal><ArticleTitle>Drug A in <i>severe</i> asthma.</ArticleTitle><Abstract><AbstractText Label="METHODS">We randomly assigned 300 adults to drug A or placebo for a year.</AbstractText><AbstractText Label="RESULTS">Exacerbations fell by 40% &#xb1; 3 with drug A as compared with placebo over the whole of the year of follow-up that was planned at the start.</AbstractText></Abstract></Article></MedlineCitation><PubmedData><History><PubMedPubDate PubStatus="entrez"><Year>2026</Year><Month>12</Month><Day>5</Day></PubMedPubDate></History></PubmedData></PubmedArticle></PubmedArticleSet>`;
const pages: Array<[RegExp, string | Error]> = [
  [/who\.int\/api/, JSON.stringify({ value: [{ Title: 'Guidelines on fluids', PublicationDateAndTime: '2026-12-11T00:00:00Z', UrlName: 'b1', DownloadUrl: '//iris.who.int/x', Tag: 'Guideline', Overview: '<p>Fluids</p>' }, { Title: 'Annual report', PublicationDateAndTime: '2026-12-11T00:00:00Z', UrlName: 'b2', Tag: 'Report' }, { Title: 'Guideline of old', PublicationDateAndTime: '2025-12-11T00:00:00Z', UrlName: 'b3', Tag: 'Guideline' }] })],
  [/icmr/, '<table><tr><td>1</td><td>Guidelines on antimicrobial use</td><td><a href="/icmrobject/uploads/Guidelines/1765400000_amr.pdf">View</a></td></tr></table>'],
  [/oncology-cancer/, '<table><tr><td><a href="/drugs/a">FDA approves drug B</a></td><td>On December 10, FDA approved drug B.</td><td>12/10/2026</td></tr></table>'],
  [/rss/, '<rss><item><title>Best Shop - 741102 - 12/15/2026</title><link>http://www.fda.gov/w</link><pubDate>Tue, 15 Dec 2026 10:00:00 EST</pubDate></item><item><title>FDA warns of liver injury with drug C</title><link>http://www.fda.gov/c</link><description>&lt;p&gt;Rare but serious.&lt;/p&gt;</description><pubDate>Mon, 14 Dec 2026 10:00:00 EST</pubDate></item></rss>'],
  [/esearch/, JSON.stringify({ esearchresult: { idlist: ['42'] } })],
  [/efetch/, PUBMED],
];
const get = (over: RegExp | null = null) => async (url: string) => {
  const hit = pages.find(([p]) => p.test(url));
  if (!hit || over?.test(url)) throw new Error('down');
  return new TextEncoder().encode(hit[1] as string);
};

describe('the public sources', () => {
  const since = new Date('2026-12-01T00:00:00Z');
  it('gives what is new and worth a look, newest first, each with a real address', async () => {
    const { items, silent } = await new PublicFeeds(get()).latest('general-medicine', since);
    expect(silent).toEqual([]);
    expect(items.map((i) => [i.sourceName, i.url, i.publishedOn])).toEqual([
      ['FDA', 'https://www.fda.gov/c', '2026-12-14'],
      ['WHO', 'https://www.who.int/publications/i/item/b1', '2026-12-11'],
      ['FDA', 'https://www.fda.gov/drugs/a', '2026-12-10'],
      ['N Engl J Med', 'https://pubmed.ncbi.nlm.nih.gov/42/', '2026-12-05'],
    ]);
    expect(items[1]).toMatchObject({ textUrl: 'https://iris.who.int/x', snippet: 'Fluids' });
  });
  it('marks an Indian body, and goes on when a source is down', async () => {
    const { items, silent } = await new PublicFeeds(get(/rss|who/)).latest('general-medicine', new Date('2025-12-01T00:00:00Z'));
    expect(silent.sort()).toEqual(['FDA', 'WHO']);
    expect(items.find((i) => i.sourceName === 'ICMR')).toMatchObject({ india: true, title: 'Guidelines on antimicrobial use', publishedOn: '2025-12-10' });
  });
});

describe('an original as words', () => {
  it('takes no longer for a page of tags left open', () => {
    const began = Date.now();
    for (const tag of ['<script>', '<head><header>', '<!-', '<td ', '<svg ', '</header>']) htmlText(tag.repeat(300_000));
    inside('<td '.repeat(300_000), 'td');
    inside('<td>'.repeat(300_000), 'td');
    expect(Date.now() - began).toBeLessThan(5_000);
  });
  it('reads PubMed by its record, a page without its scripts, and nothing from a wall or a dead address', async () => {
    const o = new WebOriginals(get());
    expect(await o.read('https://pubmed.ncbi.nlm.nih.gov/42/')).toContain('RESULTS: Exacerbations fell by 40% ± 3 with drug A');
    expect(await o.read('https://nowhere.example/x')).toBeNull();
    expect(await new WebOriginals(async () => new TextEncoder().encode('<p>Turn on JavaScript</p>')).read('https://a.example/x')).toBeNull();
    expect(htmlText('<p>MAP < 60 mmHg, p <0.05</p><header>Kept</header><!-- gone --><nav>Menu</nav>End')).toBe('MAP < 60 mmHg, p <0.05\nKept End');
    expect(htmlText('<style>p{}</style><h1>A &amp; B</h1><script>x()</script><p>One<br>two</p>')).toBe('A & B\nOne\ntwo');
  });
});
