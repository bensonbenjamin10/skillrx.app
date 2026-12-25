import type { FoundItem } from '../../modules/updates';
import { patient, type ReadPublic, textOf } from './fetch-text';
import { htmlText, inside, oneLine, unescapeHtml } from './html-text';
import { pubmedRecords } from './originals.adapter';

/** One place new things are published. `latest` throws when it cannot be read. */
export interface Source {
  name: string;
  latest(specialtyId: string, since: string, get: ReadPublic): Promise<FoundItem[]>;
}

const MB = 1024 * 1024;
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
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
/** WHO's publications list. Its API cannot filter by kind, so guidance is picked here. */
export const who: Source = {
  name: 'WHO',
  async latest(_s, since, get) {
    const q = '?sf_culture=en&$orderby=PublicationDateAndTime%20desc&$top=60&$select=Title,PublicationDateAndTime,UrlName,DownloadUrl,Tag,Overview';
    const body = JSON.parse(textOf(await get(`https://www.who.int/api/hubs/publications${q}`, 4 * MB))) as { value?: WhoItem[] };
    return (body.value ?? []).flatMap((p) => {
      const on = p.PublicationDateAndTime ? dayOf(p.PublicationDateAndTime) : null;
      if (!p.Title || !p.UrlName || !on || on < since || !/guideline|guidance/i.test(`${p.Tag ?? ''} ${p.Title}`)) return [];
      return [{ sourceName: 'WHO', url: `https://www.who.int/publications/i/item/${encodeURIComponent(p.UrlName)}`, textUrl: p.DownloadUrl ? absolute(p.DownloadUrl, 'https://iris.who.int') : null, title: clip(oneLine(p.Title), 240), snippet: clip(oneLine(p.Overview ?? ''), 900), publishedOn: on, india: false }];
    });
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

const GENERAL = ['N Engl J Med', 'Lancet', 'JAMA', 'BMJ', 'Ann Intern Med', 'Nat Med'];
/** The journals and subject words PubMed is asked with, by specialty. A specialty not here reads the general ones. */
const PUBMED: Record<string, { journals: string[]; about: string }> = {
  'general-medicine': { journals: [...GENERAL, 'Circulation', 'Eur Heart J', 'Diabetes Care', 'Lancet Infect Dis', 'Lancet Respir Med', 'Am J Respir Crit Care Med', 'Gastroenterology', 'Kidney Int', 'Blood', 'JAMA Intern Med', 'Indian J Med Res'], about: '' },
  'general-surgery': { journals: [...GENERAL, 'Ann Surg', 'JAMA Surg', 'Br J Surg', 'World J Surg', 'Lancet Gastroenterol Hepatol', 'Surg Endosc'], about: '(surgery[tiab] OR surgical[tiab] OR operative[tiab] OR postoperative[tiab] OR surgical procedures, operative[mh])' },
  obgyn: { journals: [...GENERAL, 'Obstet Gynecol', 'Am J Obstet Gynecol', 'BJOG', 'Lancet Glob Health', 'Ultrasound Obstet Gynecol', 'Hum Reprod'], about: '(pregnancy[tiab] OR obstetric*[tiab] OR gynecolog*[tiab] OR maternal[tiab] OR labour[tiab] OR postpartum[tiab] OR cervical[tiab] OR ovarian[tiab] OR contracept*[tiab])' },
  'radiation-oncology': { journals: [...GENERAL, 'Lancet Oncol', 'J Clin Oncol', 'JAMA Oncol', 'Ann Oncol', 'Int J Radiat Oncol Biol Phys', 'Radiother Oncol'], about: '(radiotherapy[tiab] OR radiation[tiab] OR chemoradi*[tiab] OR stereotactic[tiab] OR brachytherapy[tiab] OR proton[tiab])' },
  anaesthesiology: { journals: [...GENERAL, 'Anesthesiology', 'Br J Anaesth', 'Anaesthesia', 'Anesth Analg', 'Eur J Anaesthesiol', 'Reg Anesth Pain Med', 'Intensive Care Med', 'Crit Care Med', 'Indian J Anaesth'], about: '(anesthe*[tiab] OR anaesthe*[tiab] OR perioperative[tiab] OR intraoperative[tiab] OR "nerve block"[tiab] OR analgesi*[tiab] OR intubat*[tiab] OR ventilat*[tiab] OR sedation[tiab] OR "critically ill"[tiab] OR "intensive care"[tiab])' },
  paediatrics: { journals: [...GENERAL, 'Pediatrics', 'JAMA Pediatr', 'Lancet Child Adolesc Health', 'Arch Dis Child', 'J Pediatr', 'Pediatr Infect Dis J', 'Indian Pediatr'], about: '(child*[tiab] OR infant*[tiab] OR neonat*[tiab] OR newborn*[tiab] OR preterm[tiab] OR pediatric*[tiab] OR paediatric*[tiab] OR adolescen*[tiab])' },
  orthopaedics: { journals: [...GENERAL, 'J Bone Joint Surg Am', 'Bone Joint J', 'Clin Orthop Relat Res', 'J Arthroplasty', 'Am J Sports Med', 'Spine (Phila Pa 1976)', 'J Orthop Trauma', 'Acta Orthop', 'Indian J Orthop'], about: '(fracture*[tiab] OR orthop*[tiab] OR arthroplast*[tiab] OR osteoporo*[tiab] OR osteoarthritis[tiab] OR ligament*[tiab] OR tendon*[tiab] OR rotator[tiab] OR spinal[tiab] OR scoliosis[tiab] OR musculoskeletal[tiab])' },
};
const EUTILS = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&retmax=40&sort=pub_date&datetype=edat';

/** Guidelines and large or late trials in the journals doctors read, by the day PubMed added them. */
export const pubmed: Source = {
  name: 'PubMed',
  async latest(specialtyId, since, get) {
    const { journals, about } = PUBMED[specialtyId] ?? { journals: GENERAL, about: '' };
    // New records carry no publication type for weeks: the title's own words find them.
    const kinds = '(guideline[pt] OR practice guideline[pt] OR randomized controlled trial[pt] OR clinical trial, phase iii[pt] OR guideline*[ti] OR recommendations[ti] OR randomized[ti] OR randomised[ti] OR trial[ti] OR "phase 3"[tiab] OR (randomly[tiab] AND assigned[tiab]))';
    const term = [`(${journals.map((j) => `"${j}"[ta]`).join(' OR ')})`, kinds, ...(about ? [about] : []), 'hasabstract'].map((t) => `(${t})`).join(' AND ');
    const today = new Date().toISOString().slice(0, 10);
    const found = JSON.parse(textOf(await patient(get, `${EUTILS}&mindate=${since.replaceAll('-', '/')}&maxdate=${today.replaceAll('-', '/')}&term=${encodeURIComponent(term)}`, MB))) as { esearchresult?: { idlist?: string[] } };
    const ids = (found.esearchresult?.idlist ?? []).filter((id) => /^\d+$/.test(id));
    if (!ids.length) return [];
    return inside(textOf(await patient(get, pubmedRecords(ids), 8 * MB)), 'PubmedArticle').flatMap((a) => {
      const id = /<PMID[^>]*>(\d+)</.exec(a)?.[1];
      const title = oneLine(inside(a, 'ArticleTitle')[0] ?? '').replace(/\.$/, '');
      const added = /<PubMedPubDate PubStatus="entrez">\s*<Year>(\d+)<\/Year>\s*<Month>(\d+)<\/Month>\s*<Day>(\d+)</.exec(a);
      const on = added ? `${added[1]}-${added[2]!.padStart(2, '0')}-${added[3]!.padStart(2, '0')}` : null;
      const abstract = inside(a, 'AbstractText').map(oneLine).join(' ');
      const journal = oneLine(inside(a, 'ISOAbbreviation')[0] ?? 'PubMed').replace(/\./g, '');
      return id && on && on >= since && title && abstract ? [{ sourceName: clip(journal, 40), url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`, textUrl: null, title: clip(title, 240), snippet: clip(abstract, 900), publishedOn: on, india: /^Indian /.test(journal) }] : [];
    });
  },
};
