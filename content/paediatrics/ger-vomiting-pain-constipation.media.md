# Media plan: Spitting up, vomiting, tummy ache and constipation

- `h-refx-normal`: none in this set. Colour of vomit and red flags are tables.
- `h-refx-pain`: none. Criteria and doses are tables.
- `h-refx-const`: none in this set. A contrast enema of Hirschsprung disease would teach later (one is in the surgery note `paedsurg-neonatal-obstruction`).
- `h-refx-rare`: none in this set. A barium swallow of achalasia would teach later.

## Coverage map

- Reflux disease (369): `b-refx-gerd` to `b-refx-tests`
- Normal digestive phenomena (351): `b-refx-usual`
- Major symptoms and signs (352): `b-refx-colour`, `b-refx-alarm`, `b-refx-red`
- Disorders of brain-gut interaction (389): `b-refx-fap`, `b-refx-faptx`, `b-refx-cwhy` to `b-refx-habit`, rumination in `b-refx-motil`
- Peptic ulcer disease (381): `b-refx-ulcer` to `b-refx-hpdose`
- Cyclic vomiting (390): `b-refx-cvs` to `b-refx-cvsflag`
- Motility disorders and Hirschsprung disease (378): `b-refx-case`, `b-refx-red`, `b-refx-motil`
- Dysmotility of the oesophagus (367): `b-refx-motil`, `b-refx-ruminate`
- Left out: pyloric stenosis, malrotation and appendicitis in detail, inflammatory bowel disease, coeliac disease, gut bleeding, eosinophilic oesophagitis (their own notes in PLAN.md)

## Verify

Confirmed while building:
- Reflux: IAP and ISPGHAN 2021 full text (no PPI trial in infants, 4-week trial in older children, 8 weeks for erosions, omeprazole 1 to 4 mg/kg, pH limits of 10 and 7%, thickeners, formula trial, ranitidine warning) and the IAP STG 2022 chapter. Omeprazole limit 40 mg: PMC12963942.
- Constipation: IAP STG 2022 as printed on medicaldialogues.in (criteria, PEG, lactulose, tapering, posture); ESPGHAN and NASPGHAN 2026 full text (PMC13446596: PEG, bisacodyl, phosphate enema by age, 2 to 4 weeks without cow's milk). The two PEG ranges differ: both are shown.
- Cyclic vomiting criteria, rumination and functional dyspepsia: Rome V 2026 paper read. Drug doses: NASPGHAN 2025 table read.
- H. pylori: ESPGHAN and NASPGHAN 2024 guideline read (indications, 14 days, dose table, bismuth, test of cure at 6 to 8 weeks).
- Colic renamed infant distress syndrome: summary of the Rome V lower gut paper.
- Saline washouts 10 to 20 mL/kg: our surgery note. Milk 400 to 500 mL a day: our note `iycf-breastfeeding-complementary`.

Reviewer (26 Dec 2026):
- Confirmed: PEG at most 100 g a day to clear; no phosphate enema under 2 years (MSD Manual table; IAP gives it for 2 to 18 years).
- Corrected: PEG 17 g a day from "a big child starts at" to "usual maximum" (MSD Manual table).
- Corrected: reflux "almost all stop by 12 to 18 months" to "most stop by 12 to 18 months, 9 in 10 by 2 years" (IAP STG 2022 chapter 92).
- Corrected: bismuth now named as subcitrate, with all four weight bands (ESPGHAN and NASPGHAN 2024, table 5). Rest of the H. pylori table matches.
- Corrected: propranolol from "1 mg/kg in 2 doses, up to 3" to 0.5 to 1 mg/kg a day to start, up to 3, at most 40 mg a dose (NASPGHAN 2025 table; its 40 mg tablet dose is for over 7 years). Other cyclic vomiting doses match.
- Added: two or more features make the diagnosis of constipation (IAP); the 4-week PPI exception where endoscopy cannot be had (IAP and ISPGHAN 2021); Sandifer syndrome; what to do for colic. Two questions no longer cite a guideline that does not cover their subject.
- UNCHECKED: phosphate enema risk in kidney disease; benefit of hypnotherapy and behaviour therapy; normal stool range of a breastfed baby; achalasia, gastroparesis and pseudo-obstruction rows (standard teaching). Bleeding ulcer endoscopy within 24 hours agrees with `ibd-gi-bleed-pancreatitis`.
- UNCHECKED: Rome V lower gut criteria were not read in full, so constipation uses the IAP list.
