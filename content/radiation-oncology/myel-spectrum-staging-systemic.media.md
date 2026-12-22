# Media plan: myel-spectrum-staging-systemic (topic 1 of 3, chapter 88 Plasma Cell Neoplasms, Perez & Brady 8e)

## Coverage map (chapter 88 sub-headings -> topic and section)

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Epidemiology and Etiology | myel-spectrum-staging-systemic `h-ps-spectrum` (b-ps-epi). Registry numbers by country and US case counts left out: not decision-making. Benzene/hair dye associations left out: weak evidence. |
| Pathophysiology | myel-spectrum-staging-systemic `h-ps-spectrum` (b-ps-patho) |
| Clinical Presentation (MGUS, smouldering, SP, MM, plasma cell leukaemia, POEMS, amyloid) | `h-ps-spectrum` (spectrum table, SLiM-CRAB, PCL, POEMS pearl); solitary plasmacytoma presentation and histology in myel-solitary-plasmacytoma `h-sp-define`; amyloid by cross-reference to the medicine note |
| Diagnostic Workup and Staging | `h-ps-workup` (labs, imaging table, bone scan trap, SP imaging) and `h-ps-staging` (Durie-Salmon, ISS/R-ISS/R2-ISS) |
| Prognostic Factors: Solitary Plasmacytoma | myel-solitary-plasmacytoma `h-sp-prognosis` |
| Prognostic Factors: Multiple Myeloma | `h-ps-staging` (b-ps-highrisk, b-ps-oldfactors) |
| Management of Solitary Plasmacytoma | myel-solitary-plasmacytoma `h-sp-treat` |
| Management of Multiple Myeloma (induction, ASCT, tandem, allogeneic, maintenance, relapse, BsAb, CAR-T, supportive care) | `h-ps-systemic` (overview only, with radiation-relevant drug table). Trial-by-trial induction history (VAD, BD vs VAD, thalidomide, MP/MPT, FIRST, tandem and allogeneic transplant details) left out: haematology detail taught in 'Treating myeloma, and AL amyloid, Waldenström and POEMS' (content/medicine). |
| Radiation Therapy of Multiple Myeloma | myel-palliative-rt (all sections) |
| Radiation Therapy Techniques (volumes, techniques, dose, response and follow-up) | myel-solitary-plasmacytoma `h-sp-volumes` and `h-sp-treat`; palliative fields in myel-palliative-rt `h-pr-bone` |

## Media per section
- `h-ps-spectrum`: none. Table and mnemonic carry it. (A marrow smear exists in the library as myeloma-marrow-plasma-cells for the medicine note; not repeated.)
- `h-ps-workup`: none placed. Wanted later: a CC BY whole-body low-dose CT or PET-CT showing lytic disease.
- `h-ps-staging`: none; tables.
- `h-ps-systemic`: none; text and table.

## Drafting notes (builder, 22 Dec 2026)
Licensed Perez 8e ch 88 read once from Drive; own words and own tables throughout. Newer than the 8e: R2-ISS (2022), IMWG 2025 high-risk definition, PERSEUS 2024 published result, IMROZ and CEPHEUS (2024 to 2025), IMWG 2021 PCL definition (the 8e already uses 5%).

## Verify
1. IMWG 2014 CRAB and SLiM thresholds (calcium > 2.75 mmol/L or > 0.25 above ULN; FLC ratio >= 100 with involved FLC >= 100 mg/L).
2. Smouldering myeloma about 10% a year for 5 years (Kyle NEJM 2007).
3. PCL >= 5% circulating plasma cells (Fernández de Larrea, Blood Cancer J 2021).
4. POEMS: RT about 40 to 50 Gy for 1 to 3 sclerotic lesions without clonal marrow (Dispenzieri, Am J Hematol annual update). Check dose wording.
5. ISS medians 62/44/29 months (Greipp 2005); R-ISS 5-year OS 82/62/40% (Palumbo 2015).
6. R2-ISS points: ISS III 1.5, ISS II 1, del17p 1, high LDH 1, t(4;14) 1, 1q gain 0.5 (D'Agostino JCO 2022).
7. IMWG 2025 high-risk definition wording (Avet-Loiseau et al., JCO 2025): del(17p) cut-off (about 20% of plasma cells), TP53 mutation, t(4;14)/t(14;16)/t(14;20) with 1q+ or del(1p32), biallelic del(1p32), high β2M with normal creatinine. Simplified in b-ps-highrisk.
8. PERSEUS 4-year PFS 84.3% vs 67.7% (Sonneveld NEJM 2024). MAIA median PFS 61.9 vs 34.4 months.
9. Myeloma IX: zoledronic acid survival benefit vs clodronate (Morgan, Lancet 2010).
10. Indian median age mid-50s (TMC and other Indian cohorts); Indian-made CAR-T products (CD19 product approved 2023; any BCMA product status not checked). ICMR consensus document for multiple myeloma: confirm title and year.
11. Daratumumab blood bank interference and DTT method (Chapuy, Transfusion 2015).

## Reviewer check (22 Dec 2026, independent reviewer)
Chapter 88 read once from Drive (copy deleted). Coverage map checked against the chapter's sub-headings: complete; nothing added. No sentences, tables or captions copied (series tables 88.5 and 88.6 not reproduced; our tables built from facts).
- Verify 6 confirmed: R2-ISS points (ISS III 1.5, ISS II 1, del(17p) 1, high LDH 1, t(4;14) 1, 1q+ 0.5) and groups 0 / 0.5-1 / 1.5-2.5 / 3-5 (D'Agostino JCO 2022; ASCO Post summary). Group score ranges added to b-ps-iss and c-ps-r2iss.
- Verify 7 fixed: IMS-IMWG 2025 (Avet-Loiseau, JCO 2025;43(24):2739-51): del(17p) CCF >= 20% and/or TP53 mutation; t(4;14)/t(14;16)/t(14;20) only with 1q+ and/or del(1p32); biallelic del(1p32) or monoallelic del(1p32) with 1q+; β2M >= 5.5 mg/L with creatinine < 1.2 mg/dL. b-ps-highrisk rewritten (the monoallelic-del(1p32)-with-1q+ criterion was missing); card c-ps-imwg25 added.
- The 8e predates R2-ISS and IMWG 2025 (it lists the FISH panel and early relapse within 18 months); the note follows the newer sources.
