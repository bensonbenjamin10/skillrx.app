# Media plan: cutlym-mf-staging-tsebt (topic 1 of 2, chapter 86 Primary Cutaneous Lymphomas, Perez & Brady 8e)

Chapter size: about 97k characters (about 24k tokens), so two topics (brief: under 25k, 1-2 topics). One coverage map for the whole chapter is below.

One line per level-1 section. 1 picture placed (reviewer dropped the surface-dose diagram, 22 Dec 2026).

- `h-mf-dx`: none. Lesion table carries it. Wanted later: a CC BY clinical panel of patch, plaque, tumour and erythroderma (no faces).
- `h-mf-stage`: none. TNMB and stage-group tables carry it.
- `h-mf-local`: none. Wanted later: a CC BY photo of an electron cut-out on a solitary MF plaque.
- `h-mf-tsebt`: none. The builder placed b-ts-img (J Appl Clin Med Phys 2026 Fig 6, surface dose maps on 3D body scans); the reviewer looked at it and dropped it: the models are unclothed scans of real volunteers, the black face boxes are small and leave profiles visible in the side views, and the teaching point (shadowed flanks, axillae, inner thighs) is carried by b-ts-shadow. Wanted later: a drawn diagram of the six positions and dual-field gantry angles (our own).
- `h-mf-results`: b-ts-photo, disseminated plaque MF before, 1 month and 1 year after TSEBT (Front Oncol 2025, CC BY 4.0; trunk only, no face, no brand names).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| mf-plaques-before-after-tsebt | https://pmc-oa-opendata.s3.amazonaws.com/PMC11997445.1/fonc-15-1498855-g002.jpg | Mycosis fungoides plaques before and after total skin electron beam therapy (Figure 2) | Photo: Front Oncol 2025;15:1498855, CC BY 4.0, via PMC | 43309a4f382ab6d29b9404c74a30483ee5ef010aca2b7aa03e81735ced5e3b59 |

Licence checked in the PMC S3 .json file: "CC BY". Size 708 x 220 (long side at least 640). Reviewer looked at it: trunk and arms only, no face; forearm tattoos and a plain wristwatch visible, no brand legible.

## Coverage map (whole chapter 86, PDF pages 5639-5681; sub-headings from the chapter text, as contents.json lists only the chapter)

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Introduction; WHO-EORTC classification (Table 86.1), WHO 2022 | cutlym-mf-staging-tsebt b-mf-intro; cutlym-cd30-bcell b-cb-intro, b-cb-b-intro (ICC naming of PCMZL) |
| Cutaneous T-cell and NK-cell lymphomas: registry shares | b-mf-intro (shares only; registry names and years left out) |
| Mycosis fungoides: history (Alibert 1806), epidemiology | b-mf-intro (sex ratio, age); history left out (no clinical use) |
| Cutaneous disease (premycotic, patch, plaque, tumour, erythroderma) | b-mf-lesions |
| Leukemic CTCL and Sézary syndrome (B0-B2) | b-mf-sezary, b-mf-tnmb, q-mf-sezary |
| Extracutaneous disease | b-mf-groups (N, M), b-mf-local-dose (nodal/visceral palliation) |
| Molecular and cellular pathophysiology | b-mf-path (histology and phenotype); genomic profiling and miRNA left out (no RT decision) |
| Diagnosis and evaluation; ISCL algorithm (Table 86.2) | b-mf-iscl, b-mf-dx-trap |
| History and physical; skin biopsy; node biopsy rules | b-mf-workup, q-mf-node |
| Laboratory and imaging | b-mf-workup |
| Staging and prognosis (Table 86.3; 525-patient series; CLIPi; CLIC index) | b-mf-tnmb, b-mf-groups, b-mf-stage-notes, b-mf-prog, b-mf-ia-pearl |
| Skin-directed therapy (topicals, phototherapy) | b-mf-sdt |
| Local superficial irradiation (minimal IA, margins, energy, 80% at dermis; Wilson, Cotter; Patel 4/8/12 Gy; 8 Gy palliation; toxicity) | b-mf-local-tech, b-mf-local-dose, b-mf-local-tox, b-mf-8gy-pearl |
| TSEBT technique (Table 86.4 EORTC; Stanford six dual fields; Figures 86.3-86.4) | b-ts-technique, b-ts-eortc |
| Dose and fractionation (dose-response; reduced dose) | b-ts-dose, b-ts-compare, b-ts-trap (+ Hoppe 2015 and Morris 2017 low-dose data, newer than the chapter's text) |
| Supplemental treatments (soles, perineum, scalp, folds) | b-ts-shadow |
| Side effects and shielding | b-ts-tox, b-ts-shadow |
| Clinical efficacy by T stage (T1-T4; adjuvant PUVA/HN2; boosts; ECP) | b-ts-results, q-ts-t3 |
| Palliative radiotherapy; repeat TSEBT | b-mf-local-dose (r-ld-node), b-ts-dose, b-mf-alg |
| Systemic therapy (bexarotene, HDACi, ALCANZA, MAVORIC, alemtuzumab, IFN, ECP, pembrolizumab, chemotherapy) | b-mf-systemic, b-mf-bystage; alemtuzumab and IFN response rates left out (detail without RT relevance) |
| Autologous or allogeneic stem cell transplant | b-mf-systemic |
| Treatment recommendations by stage (Table 86.5) | b-mf-bystage (own table, condensed), b-mf-alg |
| Transformed disease | b-mf-prog |
| Variants: folliculotropic, Woringer-Kolopp, GSS, hypopigmented | b-mf-variants |
| Non-MF CTCL staging (Table 86.6) | cutlym-cd30-bcell b-cb-tnm, b-cb-tnm-note |
| CD30+ LPD; PC-ALCL; LyP | cutlym-cd30-bcell b-cb-pcalcl, b-cb-lyp, b-cb-cd30-table |
| Extranodal NK/T-cell lymphoma, nasal type (cutaneous) | cutlym-cd30-bcell b-cb-rare (cross-refers to nhlrt-tcell-nk by title) |
| Subcutaneous panniculitis-like TCL; adult T-cell leukaemia/lymphoma; primary cutaneous PTCL subsets | cutlym-cd30-bcell b-cb-rare |
| Primary cutaneous B-cell lymphomas: classification; PCMZL; PCFCL; PCDLBCL-LT | cutlym-cd30-bcell b-cb-b-intro, b-cb-btable |
| PCBCL diagnosis and evaluation (PET-CT, marrow, Borrelia) | cutlym-cd30-bcell b-cb-workup |
| PCBCL staging and prognosis (CLIPI) | cutlym-cd30-bcell b-cb-clipi |
| PCMZL/PCFCL treatment: local RT, surgery, rituximab, chemotherapy, ISCL/EORTC recommendations | cutlym-cd30-bcell b-cb-indolent-rt, b-cb-4gy, b-cb-dose, b-cb-alg, b-cb-relapse-trap; rituximab and chlorambucil response figures left out (not RT decisions; rituximab named in the algorithm) |
| PCDLBCL-LT treatment: RT, rituximab, chemotherapy, recommendations | cutlym-cd30-bcell b-cb-leg, b-cb-dose, q-cb-legrx |
| Precursor haematologic neoplasm (CD4+/CD56+ hematodermic neoplasm, BPDCN) | cutlym-cd30-bcell b-cb-rare |
| Summary | b-mf-summary, b-cb-summary |

## Drafting notes (builder, 22 Dec 2026)

- Source: Perez & Brady 8e ch. 86, own words, own tables. ILROG 2015, EORTC 2002 and NCCN decide doses.
- Newer than or differing from the 8e text, used and said so:
  - Low-dose TSEBT data named (Hoppe 2015 pooled 12 Gy; Morris 2017 UK 12 Gy in 8 fractions); the chapter states the shift to reduced dose but does not name these.
  - Stage IIA: the chapter's Table 86.3 prints IIA as B0; the ISCL 2007 and 2022 tables give B0-1 (stated in b-mf-stage-notes).
  - BPDCN: tagraxofusp added (newer than the chapter's sources).
  - PC-ALCL dose: the chapter gives 34-44 Gy (older) and 20 Gy (newer); ILROG/NCCN 24-30 Gy used as the standard.
  - PCDLBCL-LT after R-CHOP: chapter 24-36 Gy; we give 30-36 Gy (36-40 Gy RT alone, ILROG) and show the chapter's range.
- India block: Shana 2024 (Indian J Cancer), Trivedi 2024 (PGIMER TSET commissioning), Parida 2023.

## Verify

1. Hoppe RT et al. J Am Acad Dermatol 2015;72:286-92: 12 Gy in 12 fractions over 3 weeks, 33 patients, ORR 88%, CR 27%. From memory; check schedule and numbers.
2. Morris S et al. IJROBP 2017;99:627-33 (UKCLG): 12 Gy in 8 fractions over 2 weeks, about 100 patients, ORR about 87%, CR 18%. From memory.
3. Thomas TO et al. IJROBP 2013;85:747-53: single 7-8 Gy fractions, CR about 94%. From memory.
4. Neelis KJ et al. IJROBP 2009;74:154-8: 2 x 4 Gy for MF lesions and 2 x 2 Gy for B-cell lesions (CR 72%, matches chapter). Check the MF schedule.
5. ILROG (Specht 2015): unilesional MF 24-30 Gy; palliation 8 Gy x1 (or 2 x 4 Gy); TSEBT 12-36 Gy; margin 1-2 cm. Not rechecked against full text.
6. CLIC index (Scarisbrick JCO 2015;33:3766-73): 5-year OS 68/44/28% (chapter gives 67.8/43.5/27.6%); confirmed against chapter.
7. Stanford TSEBT geometry: chapter 3.8 m and gantry 16-17.5 degrees; we give "3-4 m" and "roughly 15-20 degrees". Depth dose (Dmax 1 mm, 80% 6-7 mm, 20% 12.5 mm) from chapter.
8. EORTC 2002 numbers (80% at 4 mm, <20% at 20 mm, ±10%, 120%, eye <15%, marrow <0.7 Gy, 31-36 Gy trunk): from chapter Table 86.4.
9. Stage IIA B0 vs B0-1: chapter table shows B0; ISCL 2007 (Olsen) gives B0-1. Reviewer: confirm against Olsen 2007/2022.
10. Supplementary fields "about 1 Gy per fraction" and "at least about 20 Gy at 4 mm" from chapter; dose for tumour boost "often 8-12 Gy or more" is practice, not from chapter; check or remove.
11. ALCANZA ORR4 56.3% vs 12.5%, neuropathy 67% vs 6%; MAVORIC PFS 7.7 vs 3.1 months: confirmed (chapter).
12. CTCAE v5 radiation dermatitis grade wording: own summary; check.
13. India: Shana 2024 numbers (24 patients, 23 T-cell, MF 71%, 12 under 50, HTLV-1 3/10) confirmed from abstract; "PGIMER Chandigarh" inferred from Trivedi author list (Oinam, Yadav), affiliation not shown in Europe PMC; check or drop the institution name.

## Reviewer (22 Dec 2026, a different agent; chapter read once from Drive, copy deleted)

Confirmed or corrected, with sources:
- 1 Hoppe 2015: confirmed and given in full in b-ts-dose: 33 patients (IB-IIIA, three pooled phase II trials), 12 Gy at 1 Gy per fraction over 3 weeks, ORR 88%, CR 9/33 (27%), median time to response 7.6 weeks, median clinical benefit 70.7 weeks (MD Anderson Pure record of J Am Acad Dermatol 2015;72:286-92).
- 2 Morris 2017: confirmed: 103 patients, 12 Gy in 8 fractions over 2 weeks, CR 18%, PR 69% (ORR 87%), median response 11.8 months, median PFS 13.2 months (cancer.fr abstract; same figures in Specht, Front Oncol 2025 table).
- 3 Thomas 2013: confirmed: 58 patients, 270 lesions, 97% at 7 Gy or more, CR 94.4% (Europe PMC abstract).
- 4 Neelis 2009: confirmed: MF lesions 8 Gy in 2 fractions CR 92% (4 Gy failed in 70%); B-cell 2 x 2 Gy CR 72% (Europe PMC abstract).
- 5 ILROG full text could not be opened (redjournal blocked). Unilesional 24-30 Gy and TSEBT range left as the chapter (at least 24 Gy) and NCCN (12-36 Gy); ILROG is no longer cited for the TSEBT range.
- 8 EORTC table: fraction size corrected to about 1-1.2 Gy in 30-36 fractions (as the reprinted Jones 2002 table gives).
- 9 Stage IIA: Olsen, Blood 2007, Table 7 gives T1-2 N1-2 M0 B0,1 (printed "II"); the 8e table's "B0" is an error. b-mf-stage-notes reworded.
- 10 Tumour boost "often 8-12 Gy or more": not verifiable; number removed from b-mf-local-dose.
- 13 PGIMER: confirmed. Trivedi G, Oinam AS, Yadav BS et al., J Cancer Res Ther 2024;20(1):389-95, Department of Radiotherapy, PGIMER Chandigarh (Europe PMC affiliations); field 80 x 160 cm at SSD 416 cm, flat within about 5%. The "6 MeV" claim is not in the abstract and was removed. Parida 2023 is AIIMS Bhubaneswar (source list unchanged).
- Picture b-ts-img dropped (see above); its image-register row removed. b-ts-photo alt corrected (shoulders, not chin) and caption checked against the source legend.
- Originality: no sentence, table or caption copied from the chapter; tables are our own structure.
