# Media plan: ldr-head-neck-chest-brain (topic 2 of 3, chapter 22 Clinical Applications of Brachytherapy: Low Dose Rate and Pulsed Dose Rate, Perez & Brady 8e, PDF pp. 1654-1739)

## Coverage map

The full chapter map (all sub-headings, all three topics) is in ldr-pdr-principles.media.md. This topic teaches: Head and Neck (all of it, including lip, oral tongue, floor of mouth, postoperative oral series, oropharynx, nasopharynx, re-irradiation, I-125 seeds), Thorax (all except the in silico platinum study, left out) and Central Nervous System (all). DaRT for oral SCC is taught in ldr-surface-gi-gu-sites.

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Head and neck: roles, evidence vs IMRT, GEC-ESTRO and ABS guidance | `h-ldh-hn` b-ldh-role, b-ldh-select |
| Head and neck: preparation (dental, shields, feeding, tracheostomy, displacement, mouthwash) | b-ldh-prep |
| Head and neck: technique (freehand multiplane, afterloading, Rotterdam applicator, loops vs button-ended) | b-ldh-tech |
| Head and neck: PDR pulse schedules | b-ldh-pdr (own table), b-ldh-pulse-trap |
| Lip | `h-ldh-sites` b-ldh-lip |
| Oral tongue, floor of mouth, Mattei postoperative series | b-ldh-oral (subsite doses cross-referred to oral-rt-technique) |
| Oropharynx | b-ldh-oroph |
| Nasopharynx | b-ldh-npc (IAEA boost trial added from outside the book, cross-referred to npc-imrt-technique) |
| Re-irradiation, I-125 seeds for unresectable disease | b-ldh-reirr |
| Thorax: indications, workflow, mesh construction, foam, seed gun, safety survey | `h-ldh-chest` b-ldh-mesh-how, b-ldh-mesh-dose |
| Thorax: dose and curvature | b-ldh-mesh-dose |
| Thorax: sublobar resection, ACOSOG Z4032, ABS | b-ldh-z4032 |
| Thorax: incomplete resection, Pancoast, RSI for inoperable/recurrent | b-ldh-rsi, b-ldh-mesh-table |
| CNS: recurrent GBM seeds, upfront RCTs, GliaSite | `h-ldh-cns` b-ldh-gbm |
| CNS: Cs-131, GammaTile | b-ldh-cs131 |
| CNS: paraspinal seeds, dural plaques | b-ldh-spine |

## Media per section

0 pictures placed.
- `h-ldh-hn`: none placed. Wanted: a CC BY photo or CT plan of a multicatheter oral or oropharyngeal implant (oral-rt-technique already carries one; not duplicated).
- `h-ldh-sites`: none placed. Wanted: CC BY lip implant photo (no face) or Rotterdam nasopharyngeal applicator film.
- `h-ldh-chest`: none placed. Wanted: CC BY intraoperative photograph of an I-125 Vicryl mesh, or our own drawn diagram of isodoses over a curved mesh (concave side).
- `h-ldh-cns`: none placed. Wanted: CC BY postoperative CT of Cs-131 tiles in a resection cavity.

## Drafting notes (builder, 22 Dec 2026)

- Source: licensed Perez & Brady 8e ch. 22 (read once, copy deleted). Own words and tables.
- Cross-refers by exact title: oral-rt-technique, oroph-rt-planning, npc-recurrence-toxicity, lungrt-early-sbrt, cns-glioblastoma, bmets-srs-surgery.

## Verify

1. GEC-ESTRO head and neck recommendations: Mazeron 2009 (Radiother Oncol 91:150-156) and GEC-ESTRO ACROP update Kovács 2017; pulse schedule numbers as in the 8e.
2. ABS head and neck consensus: the 8e says "recently updated"; year not checked, so left out.
3. Lip: "0.5 to 5 cm alone, boost if larger", dose 45-75 Gy at the reference isodose, LC 90-95% LDR, 94% PDR: all 8e. The dose range is unusually wide; check against GEC-ESTRO lip guidance.
4. Floor of mouth bone necrosis "up to 30%": 8e.
5. Mattei et al. (79 patients, LDR 38 / PDR 41, median 55 Gy, 0.7 Gy/h, 5-year LC 76%): from 8e; journal and year not checked.
6. PDR base of tongue boost 5-year LC 89%: 8e (ref 160); authors not checked.
7. Nasopharynx boost 12-20 Gy, re-irradiation 60 Gy: 8e. IAEA trial: Rosenblatt E et al. Radiother Oncol 2014 (no benefit of boost after CRT), consistent with npc-imrt-technique.
8. Erlangen re-irradiation series: 104 patients, 5-year LC 82%, 3% surgery for toxicity (8e ref 165; probably Strnad V et al. IJROBP 2003): check.
9. Lung mesh: 100 Gy at 5 mm (8e also says "7 mm from the central axis"; left out); Vicryl absorption about 60 days.
10. ACOSOG Z4032: Fernando HC et al. J Clin Oncol 2014; 222 patients. The 8e quotes local recurrence 17% vs 14% (P = 0.59); numbers left out of the note because the published primary endpoint was time to local recurrence; check before adding.
11. RSI prescriptions 100-120 Gy and LC 80-100%: 8e summary of Chinese series.
12. Upfront I-125 GBM trials: Laperriere NJ et al. IJROBP 1998;41:1005-1011; Selker RG et al. Neurosurgery 2002;51:343-355 (BTCG 8701).
13. GammaTile FDA clearance 2018 (recurrent) and 2020 (newly diagnosed malignant): from knowledge; confirm. Cs-131 prescription "at 5 mm": Wernicke AG et al. J Neurosurg 2014 (dose value left out deliberately).
14. Dural plaques: 8e text says yttrium-90, its figure caption says phosphorus-32; note says "phosphorus-32 or yttrium-90" (MGH used both). Check.
15. Paraspinal I-125 "no myelitis despite cumulative cord doses up to 167 Gy": 8e; reworded without the number.

## Reviewer check (independent reviewer, 22 Dec 2026)

- CURVATURE (b-ldh-mesh-dose, q-ldh-curve, c-ldh-curve, summary 8): MAJOR FIX. The note said the concave side is underdosed. Geometry says the opposite: on the concave side the seeds converge, so isodoses reach further out and dose is higher; on the convex side they fan apart and the dose at the prescription depth falls short. The 8e sentence ("isodoses on the concave side are further from the implant surface, potentially decreasing the dose") is self-contradictory (isodoses further out means more dose) and was treated as a book slip. Source: Cormack RA et al. IJROBP 2007;69:1310-1315 (8e ref 189; abstract confirms curvature effect, direction from inverse-square geometry). Question key moved to the convex side.
- Item 1: GEC-ESTRO ACROP H&N update: Kovács G et al. Radiother Oncol 2017;122:248-254; 0.4 Gy × 24/day vs 0.8 Gy × 12/day, T1N0 70 vs 60 Gy, as the 8e states.
- Item 2: ABS H&N: Takácsi-Nagy Z et al., ABS task group report on combined EBRT and interstitial brachytherapy for base of tongue and other sites (8e ref 150); year left out.
- Item 5: Mattei P et al. Strahlenther Onkol 2022;198:150-158 (79 patients; 5-year LC 76%; positive margin p = 0.007; modality not significant). Confirmed from the reference list.
- Item 6: Johansson B et al. J Contemp Brachytherapy (PDR base of tongue boost), 8e ref 160.
- Item 7 (IAEA NPC): CORRECTED citation. Rosenblatt E et al. Radiat Oncol (BMC) 2014;9:67, not Radiother Oncol: 274 patients, stage III-IVA, induction chemo then 70 Gy with cisplatin, ± LDR 11 Gy or HDR 3 × 3 Gy boost; 3-year LRFS 60.5 vs 54.4% (p = 0.65). q-ldh-npc stem changed from T2N1 (stage II, outside the trial) to T3N2; b-ldh-npc now gives size and stage.
- Item 8 (Erlangen): CONFIRMED Strnad V et al. Strahlenther Onkol 2015;191:495-500 (not IJROBP 2003): 104 patients, 5-year LC 82.4%, only 3% needed surgery for toxicity. Citation added to b-ldh-reirr.
- Item 10 (Z4032): Fernando HC et al. JCO 2014;32:2456-2462: 224 randomised, 222 analysed; time to local recurrence HR 1.01 (p = 0.98); 3-year OS 71% both arms; staple-line cytology subgroup HR 0.22 (p = 0.24). Note wording correct.
- Item 12: Laperriere 1998 and Selker 2002 confirmed by reference list.
- Item 13 (GammaTile): CONFIRMED. FDA 510(k) clearance July 2018 for recurrent intracranial neoplasms; expanded January 2020 to newly diagnosed malignant intracranial neoplasms (GT Medical press release, Business Wire 27 Jan 2020). Tiles are bioresorbable collagen (the 8e says "Gelfoam"; note's "collagen" is right). Cs-131 half-life 9.7 d (8e 9.6 d).
- Item 14 (dural plaques): the 8e text cites DeLaney 2003 (IJROBP 57:239, customised Ir-192 and Y-90 plaques); its figure caption describes the P-32 film plaque, which MSKCC has reported (Folkert MR et al. Neurosurgery 2012;71:1003; Brachytherapy 2015;14:202, 68 patients, no plaque toxicity). "Phosphorus-32 or yttrium-90" is correct.
