import { describe, expect, it } from 'vitest';
import { PublicFeeds } from './feeds.adapter';
import { htmlText, inside } from './html-text';
import { paperText, WebOriginals } from './originals.adapter';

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
  it('asks PubMed for each specialty in its own journals and words', async () => {
    const asked = async (id: string) => {
      let term = '';
      const spy = async (url: string) => {
        if (url.includes('esearch')) term = new URL(url).searchParams.get('term')!;
        return get()(url);
      };
      await new PublicFeeds(spy).latest(id, since);
      return term;
    };
    for (const [id, journal, word] of [['anaesthesiology', '"Br J Anaesth"[ta]', 'anaesthe*[tiab]'], ['paediatrics', '"Indian Pediatr"[ta]', 'neonat*[tiab]'], ['orthopaedics', '"Spine (Phila Pa 1976)"[ta]', 'fracture*[tiab]']] as const) {
      const term = await asked(id);
      expect(term).toContain(journal);
      expect(term).toContain(word);
    }
    expect(await asked('a-new-one')).not.toContain('[tiab] OR neonat');
  });
  it('looks back over a year in parts, the most cited first, and asks WHO for its guidelines alone', async () => {
    const asked: string[] = [];
    const record = (id: number) => PUBMED.replace('>42<', `>${id}<`).replace(/<\/?PubmedArticleSet>/g, '');
    const spy = async (url: string) => {
      asked.push(url);
      const at = new URL(url).searchParams;
      if (url.includes('icite')) return new TextEncoder().encode(JSON.stringify({ data: [{ pmid: 2, citation_count: 9 }, { pmid: 1, citation_count: null }] }));
      if (url.includes('esearch')) return new TextEncoder().encode(JSON.stringify({ esearchresult: { idlist: at.get('maxdate')! >= '2026/12/05' ? ['1', '2'] : [] } }));
      if (url.includes('efetch')) return new TextEncoder().encode(at.get('id')!.split(',').map((n) => record(Number(n))).join(''));
      return get()(url);
    };
    const { items, silent } = await new PublicFeeds(spy).best('general-medicine', new Date('2026-09-01T00:00:00Z'));
    expect(silent).toEqual([]);
    expect(asked.find((u) => u.includes('id=2,1'))).toBeTruthy();
    expect(items.find((i) => i.url.endsWith('/2/'))!.snippet).toMatch(/^Cited 9 times so far\. We randomly/);
    expect(items.find((i) => i.url.endsWith('/1/'))!.snippet).toMatch(/^We randomly/);
    expect(asked.filter((u) => u.includes('who.int'))).toEqual([expect.stringContaining("contains(Title,'guideline')%20and%20PublicationDateAndTime%20gt%202026-09-01T00:00:00Z")]);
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
    const o = new WebOriginals(get(), 1);
    expect(await o.read('https://pubmed.ncbi.nlm.nih.gov/42/')).toContain('RESULTS: Exacerbations fell by 40% ± 3 with drug A');
    expect(await o.read('https://nowhere.example/x')).toBeNull();
    expect(await new WebOriginals(async () => new TextEncoder().encode('<p>Turn on JavaScript</p>')).read('https://a.example/x')).toBeNull();
    expect(htmlText('<p>MAP < 60 mmHg, p <0.05</p><header>Kept</header><!-- gone --><nav>Menu</nav>End')).toBe('MAP < 60 mmHg, p <0.05\nKept End');
    expect(htmlText('<style>p{}</style><h1>A &amp; B</h1><script>x()</script><p>One<br>two</p>')).toBe('A & B\nOne\ntwo');
  });
  it('reads the full paper where PubMed Central has it, by the paper’s own number and not a cited one’s, and the abstract where it does not', async () => {
    const record = (own: string) => PUBMED.replace('</PubmedData>', `<ArticleIdList><ArticleId IdType="doi">10.1/x</ArticleId>${own}</ArticleIdList><ReferenceList><Reference><ArticleIdList><ArticleId IdType="pmc">PMC999</ArticleId></ArticleIdList></Reference></ReferenceList></PubmedData>`);
    const asked: string[] = [];
    const reading = (own: string, paper: string | Error) =>
      new WebOriginals(async (url) => {
        asked.push(url);
        if (!url.includes('db=pmc')) return new TextEncoder().encode(record(own));
        if (paper instanceof Error) throw paper;
        return new TextEncoder().encode(paper);
      }, 1).read('https://pubmed.ncbi.nlm.nih.gov/42/');
    const own = '<ArticleId IdType="pmc">PMC7</ArticleId>';
    const full = await reading(own, '<article><front><abstract>Short</abstract></front><body><sec><title>Safety</title><p>Two patients died.</p></sec></body></article>');
    expect(full).toMatch(/RESULTS: Exacerbations fell[\s\S]*\n\nSafety\nTwo patients died\.$/);
    expect(asked[1]).toMatch(/db=pmc.*id=7$/);
    asked.length = 0;
    const abstract = await reading('', '');
    expect([asked.length, abstract]).toEqual([1, expect.not.stringContaining('Safety')]);
    expect(await reading(own, '<article><front/></article>')).toBe(abstract);
    expect(await reading(own, new Error('down'))).toBe(abstract);
  });
  it('leaves a paper’s reference numbers out and keeps its tables', () => {
    const ref = (n: number) => `<xref rid="r${n}" ref-type="bibr"><sup>${n}</sup></xref>`;
    expect(paperText(`<body><p>Mortality is high.${ref(1)}<sup>,</sup>${ref(3)}<sup>–</sup>${ref(5)} It fell (<xref ref-type="table" rid="t1">Table 1</xref>).</p></body><floats-group><table-wrap><label>Table 1</label><table><tr><td>Deaths</td><td>2</td></tr></table></table-wrap></floats-group>`)).toMatch(/^Mortality is high\. It fell \( ?Table 1 ?\)\.\n\nTable 1\nDeaths \| 2 \|$/);
  });
  it('keeps a study named by its authors, a power of ten, and a formula that is only in TeX, and never reads a review as the paper', () => {
    const body = (inner: string) => paperText(`<article><body><p>${inner}</p></body></article>`);
    expect(body('A trial by <xref ref-type="bibr" rid="r1">Smith (2020)</xref> [<xref ref-type="bibr" rid="r2">2</xref>] gave 3 × 10<sup>9</sup>/L')).toMatch(/^A trial by Smith \(2020\) +gave 3 × 10⁹\/L$/);
    expect(body('Odds <tex-math>2.4</tex-math> higher')).toBe('Odds 2.4 higher');
    expect(body('Odds <mml:math>2.4</mml:math><tex-math>$$2.4$$</tex-math> higher')).toBe('Odds 2.4 higher');
    expect(paperText('<article><front/><sub-article><body><p>Reviewer 1</p></body></sub-article></article>')).toBe('');
    const began = Date.now();
    paperText(`<body>${'<xref ref-type="bibr" '.repeat(60_000)}</body>`);
    expect(Date.now() - began).toBeLessThan(2_000);
  });
});
