# Media plan: reirr-principles-tolerance (topic 1 of 2, chapter 28 Reirradiation, Perez & Brady 8e, pages 1976-2001)

## Coverage map (chapter 28 sub-headings -> where taught)

| Chapter sub-heading | Where taught |
| --- | --- |
| Introduction (definitions, ESTRO-EORTC 2022, evidence base) | this topic, `h-rp-defs` (b-rp-why, b-rp-defs-table, b-rp-type2, b-rp-report) |
| Tissue Tolerance and Recovery: General Aspects | this topic, `h-rp-recovery` (b-rp-general); IMRT and proton toxicity in `h-rp-decide` (b-rp-protons) and topic 2 `h-rs-hn` |
| Large Arteries (aorta, carotid, CBOS) | this topic, b-rp-organ-table, b-rp-cbos |
| Lung/Thorax (and Table 28.1 regimens) | b-rp-organ-table; topic 2 b-rs-lung; Table 28.1 regimens taught as principles in b-rp-fx and b-rp-tools (our own table) |
| Spinal Cord (Ang primates, Nieder, Medin swine, Sahgal SBRT) | b-rp-cord, b-rp-organ-table, b-rp-worked; Medin swine model left out (preclinical detail; the Sahgal rule carries the clinical point) |
| Brain (glioma, Table 28.2, RTOG 1205, Swiss cumulative doses, RTOG 90-05, repeat SRS) | Swiss limits in b-rp-organ-table; the rest in topic 2 `h-rs-brain` |
| Heart | b-rp-organ-table |
| Kidney and Bladder | b-rp-organ-table, b-rp-time-pearl |
| Discussion (selection prerequisites, fractionation, protons, ReCare) | `h-rp-decide` (b-rp-select, b-rp-fx, b-rp-tools, b-rp-protons), b-rp-report |
| Selected head and neck, Breast sections | topic 2 (reirr-evidence-by-site) |
| Figures 28.1, 28.3, 28.4 (case examples) | not reproduced; the worked example (b-rp-worked) and the rectal and lung blocks of topic 2 teach the same points |

Dose summation method (registration, EQD2 per organ, recovery credit) is added beyond the chapter from the ESTRO-EORTC reporting recommendations; the LQ arithmetic itself is cross-referred to "BED, EQD2 and overall treatment time: calculations and treatment gaps" (radiobiology book) and the cord limits to "Brain, optic pathway, brainstem, cochlea and spinal cord: dose limits for conventional RT, SRS and SBRT".

## Media per section

- `h-rp-defs`: none. Definitions; the table carries it.
- `h-rp-recovery`: none. Wanted later: a schematic of recovery over time by tissue (cord rising, kidney and bladder falling), to be drawn.
- `h-rp-sum`: 1 picture placed (b-rp-img-isotoxic): pelvic SBRT reirradiation planned on mapped background dose. Active lesson considered (a step-by-step cumulative EQD2 calculation) but not built: the worked text example and two calculation questions cover it; a lesson can be added later (one per chapter allowed).
- `h-rp-decide`: none. Choices and evidence; nothing to see.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| reirr-pelvis-isotoxic-plan | https://pmc-oa-opendata.s3.amazonaws.com/PMC12775924.1/gr1.jpg | Isotoxic pelvic SBRT reirradiation planned on mapped background dose (Figure 1) | Scan and graph: Phys Imaging Radiat Oncol 2025;37:100889, CC BY 4.0, via PMC | 02be92dbe54551ecac35a084621913161e5cb0144c91f7a41007c0d32fc31972 |

722 x 387 px (long side over 640). Licence checked in the S3 .json: "CC BY". No faces or brand names.

## Verify

1. ESTRO-EORTC terms (Andratschke, Lancet Oncol 2022): type 1 = overlap "irrespective of toxicity concerns"; type 2 = no overlap, cumulative-dose concern; repeat organ irradiation = neither. Check the consensus also names an umbrella "repeat irradiation" term (left out here).
2. ReCare (EORTC/ESTRO) is a cohort study collecting real-world reirradiation data; check its status.
3. Ang primate recovery estimates 76%, 85%, 101% at 1, 2, 3 years (chapter; Ang IJROBP 2001); cumulative 150-167%.
4. Nieder 2006: cumulative BED 135.5 Gy2 or less, each course 98 Gy2 or less, interval 6 months or more (matches rb-bed-eqd2 and tol-cns-cord). EQD2 conversions 67.75 and 49 Gy computed by us (BED/2 for alpha/beta 2).
5. Sahgal 2012 / HyTEC 2021: SBRT thecal sac Pmax 20-25 Gy EQD2, cumulative about 70 Gy, SBRT under about 50%, interval 5 months or more (chapter and tol-cns-cord agree).
6. Swiss brain series: brain up to 120 Gy, brainstem under 100 Gy, chiasm and optic nerves under 75 Gy EQD2 (alpha/beta 2) (chapter ref 49; author not named here).
7. Evans aorta: 35 lung patients; grade 5 aortic toxicity in 25% at 120 Gy or more summed (raw composite) to 1 cm³, none below. Journal given as Radiother Oncol 2013: check.
8. Carotid 120 Gy suggestion (chapter ref 28).
9. Yamazaki CBOS: 381 patients, 8.4%, median 5 months, 69% of those died; CBOS index items (>180° invasion, ulceration, nodal area irradiation), 0-3.
10. Heart (Wondergem rats), bladder (mice, no recovery to 9 months), kidney (progressive): from chapter.
11. Proton head and neck reirradiation: grade 3 or worse 15% acute, 25% late (chapter ref 26). Lung proton reirradiation 57 patients, 6 grade 5 (attributed to Chao HH, J Thorac Oncol 2017 in topic 2: check).
12. Thoracic dose-mapping benchmark (Phys Imaging Radiat Oncol 2026, PMC12886061): inter-centre variation, worse with anatomical change; stated qualitatively only.
13. Worked example arithmetic: 45 Gy in 35 to cord = 37.0 Gy EQD2 (alpha/beta 2); allowance about 31 Gy; 30 fractions -> 1.26 Gy per fraction, about 38 Gy physical.

## Drafting notes (builder, 22 Dec 2026)

- Read the licensed chapter once (Drive ch028, about 18k tokens -> 2 topics); chapter copy deleted from /tmp/claude-tool-results. All sentences and tables are our own; the organ table, steps table and technique table are our own structure (the chapter's Table 28.1 is a regimen-by-site tick grid; not reproduced).
- Where newer than the 8e text: HyTEC 2021 cited beside Sahgal 2012.

## Reviewer pass (independent reviewer, 22 Dec 2026)

Read the licensed chapter 28 once (copy deleted). Coverage map checked against the chapter's sub-headings: complete.
- Confirmed: Evans JD, Radiother Oncol 2013;106:327-332: 35 patients, grade 5 aortic toxicity 25% at raw (physical) composite 1 cm³ dose of 120 Gy or more, 0% below (P = .047); median raw composite 110 Gy. Item 7 closed.
- Confirmed: Chao HH, J Thorac Oncol 2017;12:281-292: 57 patients, 6 grade 5. The risk factors (central airway overlap, mean oesophagus and heart dose, concurrent chemotherapy) were for grade 3 or worse toxicity, not grade 5: b-rp-protons and c-rp-protons corrected. Item 11 closed.
- Confirmed from chapter references: Sahgal's SBRT reirradiation rule is cited in the 8e as the HyTEC paper (IJROBP 2021;110:124-136); Sahgal 2012 is the original. Nieder 2006, Ang 2001, Yamazaki 2013/2015, Swiss series (Stiefel, Clin Transl Radiat Oncol 2021) and McDonald proton head and neck (IJROBP 2016) match the chapter.
- Arithmetic redone: worked example (37.0, 31, 1.27 Gy x 30 = 38 Gy), q-rp-calc (28), q-rp-physical (36 + 28 = 64): correct.
- Cross-note consistency: Nieder 135.5/98 Gy2/6 months and HyTEC 70/25/5 months match tol-cns-cord and rb-bed-eqd2. tol-cns-cord also quotes a more cautious "about 60 Gy cumulative EQD2" from human series; not repeated here. b-rp-cbos now points to tol-neck-thorax for the HyTEC per-course carotid limit.
- Picture re-checked (sha256 matches, CC BY, 722 x 387, no faces or brands). Paper caption: 50 Gy isotoxic vs 30 Gy background-dose plan, 5 fractions; vessels and sacral plexus most often limiting. Alt text changed from "presacral" to "pelvic target beside the hip" (what the slice shows).
