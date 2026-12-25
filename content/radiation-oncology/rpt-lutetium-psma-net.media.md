# Media plan: rpt-lutetium-psma-net (topic 2 of 3, chapter 25 Beyond the Beam: Radiopharmaceutical Therapy, Perez & Brady 8e, PDF pages 1822-1868)

## Coverage map

The whole-chapter map is in rpt-principles-dosimetry.media.md. Sub-headings taught here:

| Chapter sub-heading | Where in this note |
|---|---|
| Clinically approved agents: PSMA history, PSMA PET agents, TheraP, VISION | `h-lp-psma`: b-lp-psma-target, b-lp-select, b-lp-give, b-lp-trap-select; `h-lp-trials`: b-lp-trials, b-lp-vision |
| Clinically approved agents: NETTER-1, other SSTR agents | `h-lp-net`: b-lp-net-select, b-lp-net-trials, b-lp-netter1 |
| Clinically approved agents: iodine-131 MIBG (Azedra) | b-lp-pheo |
| Managing Adverse Events (PSMA labs, grade 2 hold or 20% cut, G-CSF, xerostomia, kidney, MDS) | `h-lp-tox`: b-lp-tox-table, b-lp-tox-manage, b-lp-trap-tmn, b-lp-pearl-map; b-lp-give |
| Implementation: DOTATATE amino acid workflow (about 4 hours) | b-lp-net-give |
| New Indications: LuTectomy, PSMAddition, PSMAfore, SPLASH, ECLIPSE, PSMA-DC, NETTER-2, LUTIA | b-lp-trials, b-lp-psmafore, b-lp-earlier, b-lp-net-trials, b-lp-netter1, b-lp-new |
| α Versus β: WARMTH Act, ACTION, TATCIST, Pb-212 | `h-lp-alpha`: b-lp-alpha, picture b-lp-ac-image |
| Same Agents, Different Diseases: SSTR in meningioma and pituitary | b-lp-pheo (last sentence) |
| Combination Therapy (PSMA with ICI, PARP) | b-lp-earlier |
| New Agents, Same Targets: rhPSMA-10.1, J591 (Lu, Ac), SAR-bisPSMA, albumin binders | b-lp-new |

Newer than the 8e text: PSMAfore full paper (Lancet 2024), FDA approval before taxanes (March 2025), OS with crossover; ECLIPSE and PSMAddition results (2025); NETTER-2 full paper (Lancet 2024); COMPETE (2025); Azedra production stopped (2024).

## Media per level-1 section

Two pictures placed. No active lesson.

- `h-lp-psma`: none; selection table carries it.
- `h-lp-trials`: one picture, `b-lp-pet-image` (PSMA PET MIPs before and after lutetium-177 PSMA-617, one response and one progression), kind scan, with longDescription.
- `h-lp-net`: none placed. Wanted later: a CC BY gallium-68 DOTATATE PET before and after PRRT.
- `h-lp-tox`: none.
- `h-lp-alpha`: one picture, `b-lp-ac-image` (actinium-225 decay chain), kind diagram, with longDescription.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| psma-pet-lu177-response-progression | https://pmc-oa-opendata.s3.amazonaws.com/PMC13704999.1/jcm-15-07766-g003.webp | PSMA PET maximum-intensity-projection images before and after 177Lu-PSMA-617 in two illustrative cases (Figure 3) | Figure: J Clin Med 2026;15(20):7766, CC BY 4.0, via PMC | 811a45e5541adfdaf8a4e71ebe90a621ce1c59065da42ed51fc0a206ab30af12 |
| ac225-decay-chain | https://pmc-oa-opendata.s3.amazonaws.com/PMC13701108.1/d6ra06959b-f4.webp | The 225Ac decay chain and the daughter-redistribution problem (Figure 4) | Figure: RSC Adv 2026 (online ahead of print), CC BY 4.0, via PMC | 6b28f7e5142036a652c053bce4bead052b31b0112a91c44dccac367f589a8688 |

Picture checks (builder): PMC13704999.1.json license_code "CC BY" (J Clin Med 2026;15(20):7766); 1549 x 779 px; looked at: four MIPs, no face (MIP silhouettes only), no brand name; article caption: case 1 decrease after 3 cycles, case 2 increased skeletal disease after 6 cycles (olaparib started before panel D). PMC13701108.1.json license_code "CC BY"; 1600 x 856 px; original schematic by the authors; no face or brand. Neither sha256 found elsewhere in content/.

## Drafting notes (builder, 22 Dec 2026)

- Source: Perez & Brady 8e chapter 25, read once from Drive and deleted. Own words and own tables.
- Book corrections: MIBG is taken up by the noradrenaline transporter (8e: "binds the norepinephrine receptor"). PSMAfore P value printed "P > .0001" in the 8e; should be less than. NETTER-1 control was high-dose octreotide LAR 60 mg (8e: "somatostatin (a.k.a. octreotide)-based therapy").
- Cross-refs by exact title: the two sibling notes; "Metastatic phaeochromocytoma and adrenal metastases: MIBG, external beam and SBRT"; "Neuroblastoma: 131I-MIBG therapy, emergency radiotherapy, palliation and late effects".

## Verify

1. VISION (Sartor, NEJM 2021): 831 men; rPFS 8.7 vs 3.4 (HR 0.40); OS 15.3 vs 11.3 (HR 0.62); grade ≥3 AEs about 53% vs 38%; PET exclusion criteria (node ≥2.5 cm short axis, solid organ ≥1 cm, bone soft tissue ≥1 cm); about 13% screen failures (126/1003). Entry labs: Hb ≥9 g/dL, ANC ≥1.5, platelets ≥100, CrCl ≥50 mL/min (from memory).
2. TheraP (Hofman, Lancet 2021; Lancet Oncol 2024): 200 men; SUVmax ≥20 and >10 at measurable sites; PSA50 66% vs 37% (ITT); grade 3-4 33% vs 53%; OS about 19 months both. "About a quarter failed screening" approximate.
3. PSMAfore (Morris, Lancet 2024): 468 men; rPFS 12.0 vs 5.59, HR 0.41 primary; 0.43 in an update (as quoted by 8e); OS not different with about 57% crossover (from memory); FDA approval 28 March 2025.
4. SPLASH: 412 men, 6.8 GBq every 8 weeks x 4, rPFS 9.5 vs 6.0 (HR 0.71) (chapter). ECLIPSE: "rPFS benefit reported 2025" (no numbers given; confirm). PSMAddition: about 1,144 men; rPFS benefit reported ESMO 2025 (HR about 0.72 from memory, not stated in note); confirm.
5. LuTectomy: "most tumours more than 10 Gy" from chapter (19 of 20 ≥10 Gy; median 35.5 Gy as printed). PSMA-DC design: chapter says placebo-controlled; note says "with or without". Check NCT05939414.
6. NETTER-1 (Strosberg NEJM 2017; Lancet Oncol 2021): 229 patients; PFS at 20 months 65.2% vs 10.8%; ORR 18% vs 3%; OS 48.0 vs 36.3 (HR 0.84); 36% crossover.
7. NETTER-2 (Singh, Lancet 2024): 226 patients, Ki-67 ≥10% to ≤55%, PFS 22.8 vs 8.5 (HR 0.276), ORR about 43% vs 9%.
8. COMPETE (Lu-177 edotreotide vs everolimus): PFS benefit reported 2025; numbers left out.
9. Lutathera administration (label): stop LAR 4 weeks, short-acting 24 h; amino acids 30 min before, total about 4 h; LAR 30 mg 4-24 h after; contraception women 7 months, men 4 months.
10. Toxicity rates in b-lp-tox-table (VISION: dry mouth 39%, fatigue 43%, nausea 35%, anaemia 32%/13% grade ≥3, thrombocytopenia 17%/8%; renal about 9%). NETTER-1: grade 3-4 lymphopenia 9%, thrombocytopenia 2%; MDS 2%; long-term t-MN 2-3% (Bergsma 2016); hormonal crisis about 1%. From memory.
11. Azedra pivotal trial (Pryma, J Nucl Med 2019): 68 patients; 25% met the primary endpoint (≥50% reduction of antihypertensives for ≥6 months); 92% PR or SD (chapter). Production ended 2024.
12. WARMTH Act (Sathekge, 2024): 488 men; xerostomia 68% after first cycle; all with >7 cycles (chapter).
13. Ac-J591: grade 1 xerostomia 34% (chapter, Tagawa). Lu-J591 phase 3 (PROSTACT, NCT04876651).
14. India: AIIMS New Delhi series (Ballal, Yadav, Bal) of Lu-PSMA, Ac-PSMA, Ac-DOTATATE: authors and years given generally; cost statements unsourced.

## Review (independent reviewer, 22 Dec 2026)

Coverage map checked against the chapter: complete. Pictures re-downloaded: sha256 match; PMC13704999.1 and PMC13701108.1 license_code "CC BY"; looked at (MIP silhouettes, schematic; no face or brand); captions match.

- Dose modification (SAFETY): the Pluvicto label (FDA 2025, Table 1) withholds for grade 2 myelosuppression until grade 1 or baseline, and adds the 20% cut (5.9 GBq) only for grade 3 or worse; recurrent grade 3+ after one cut stops treatment. The note had "grade 2: delay or cut 20%" (the 8e's general wording). Fixed in b-lp-give, b-lp-tox-manage, q-lp-tox (option B and explanations), c-lp-dose, summary.
- PSMAddition: CONFIRMED 1,144 men, rPFS HR 0.72 (95% CI 0.58-0.90), ESMO 2025 LBA6; OS immature HR 0.84; grade 3+ cytopenias 14.4% vs 5.0% (ASCO Post Dec 2025; ASCO GU 2026 abstract). No full paper seen.
- ECLIPSE: topline November 2024 (Curium release): over 400 men, 2:1, 7.4 GBq every 6 weeks up to 6 vs abiraterone or enzalutamide, crossover allowed, rPFS met. No medians or HR found; none stated in the note.
- COMPETE: CONFIRMED ESMO 2025 (abstract 1706O): 309 patients (207 vs 102), central PFS 23.9 vs 14.1 months, HR 0.67; ORR 21.9% vs 4.2%. Added to the table.
- PSMA-DC (NCT05939414): open-label, SBRT then 4 cycles vs SBRT then observation; the 8e says placebo. Note and card corrected.
- rhPSMA: the note said the therapy ligand's twin rhPSMA-7.3 is chemically identical; the chapter and the radiohybrid concept say the identical pair is natLu/18F- and 177Lu/19F-rhPSMA-10.1 (same molecule). b-lp-new fixed.
- LuTectomy: 19 of 20 men at 10 Gy or more stated (chapter).
- Still uncertain: dry eye 3% in VISION (from the chapter; not seen in the substudy paper).
