import type { FoundItem } from '../../modules/updates';
import { patient, type ReadPublic, textOf } from './fetch-text';
import { inside, oneLine } from './html-text';
import { pubmedRecords } from './originals.adapter';
import { clip, type Source } from './sources';

const MB = 1024 * 1024;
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
const EUTILS = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&datetype=edat';
// New records carry no publication type for weeks: the title's own words find them.
const KINDS = '(guideline[pt] OR practice guideline[pt] OR randomized controlled trial[pt] OR clinical trial, phase iii[pt] OR guideline*[ti] OR recommendations[ti] OR randomized[ti] OR randomised[ti] OR trial[ti] OR "phase 3"[tiab] OR (randomly[tiab] AND assigned[tiab]))';
const termOf = (specialtyId: string): string => {
  const { journals, about } = PUBMED[specialtyId] ?? { journals: GENERAL, about: '' };
  return [`(${journals.map((j) => `"${j}"[ta]`).join(' OR ')})`, KINDS, ...(about ? [about] : []), 'hasabstract'].map((t) => `(${t})`).join(' AND ');
};
const isoDay = (d: Date): string => d.toISOString().slice(0, 10);

/** The numbers of the records added between two days. */
async function search(specialtyId: string, from: string, to: string, how: string, get: ReadPublic): Promise<string[]> {
  const found = JSON.parse(textOf(await patient(get, `${EUTILS}&${how}&mindate=${from.replaceAll('-', '/')}&maxdate=${to.replaceAll('-', '/')}&term=${encodeURIComponent(termOf(specialtyId))}`, MB))) as { esearchresult?: { idlist?: string[] } };
  return (found.esearchresult?.idlist ?? []).filter((id) => /^\d+$/.test(id));
}

async function records(ids: readonly string[], since: string, get: ReadPublic): Promise<FoundItem[]> {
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
}

/** How often papers were cited so far (NIH's iCite), by their number: the nearest thing to impact a machine may ask. Silent: nothing is known, and nothing is lost. */
async function citations(ids: readonly string[], get: ReadPublic): Promise<Map<string, number>> {
  if (!ids.length) return new Map();
  try {
    const { data = [] } = JSON.parse(textOf(await get(`https://icite.od.nih.gov/api/pubs?pmids=${ids.join(',')}&fl=pmid,citation_count`, 2 * MB))) as { data?: Array<{ pmid?: number; citation_count?: number | null }> };
    return new Map(data.map((d) => [String(d.pmid), d.citation_count ?? 0]));
  } catch {
    return new Map();
  }
}

/** A long time is read in parts, so that the newest papers, hardly cited yet, stand beside the oldest. */
const PART_DAYS = 61;
const PART_FOUND = 200;
const PART_KEPT = 40;
const DAY_MS = 86_400_000;

/** Guidelines and large or late trials in the journals doctors read, by the day PubMed added them. */
export const pubmed: Source = {
  name: 'PubMed',
  async latest(specialtyId, since, get) {
    return records(await search(specialtyId, since, isoDay(new Date()), 'retmax=40&sort=pub_date', get), since, get);
  },
  /** Of each two months, the most cited, then those PubMed ranks first. */
  async best(specialtyId, since, get) {
    const out: FoundItem[] = [];
    const end = Date.now();
    for (let at = Date.parse(since); at <= end; at += PART_DAYS * DAY_MS) {
      const ids = await search(specialtyId, isoDay(new Date(at)), isoDay(new Date(Math.min(end, at + (PART_DAYS - 1) * DAY_MS))), `retmax=${PART_FOUND}&sort=relevance`, get);
      const cited = await citations(ids, get);
      const kept = [...ids].sort((a, b) => (cited.get(b) ?? 0) - (cited.get(a) ?? 0)).slice(0, PART_KEPT);
      for (const f of await records(kept, since, get)) {
        const times = cited.get(/(\d+)\/$/.exec(f.url)![1]!) ?? 0;
        out.push(times ? { ...f, snippet: clip(`Cited ${times} times so far. ${f.snippet}`, 900) } : f);
      }
    }
    return out;
  },
};
