# Media plan: pedlym-hl-response-trials (topic 1 of 3, chapter 97 Lymphomas in Children, Adolescents, and Young Adults, Perez & Brady 8e)

## Coverage map (chapter 97 sub-headings -> topic and section)

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Introduction (balance of cure and toxicity) | pedlym-hl-isrt-late-effects `h-pl2-fields` (b-pl2-history) |
| HL: Epidemiology | this topic `h-pl1-disease` (b-pl1-epi) |
| HL: Pathologic classification (subtype share by age) | `h-pl1-disease` (b-pl1-epi, b-pl1-bio) |
| HL: Biology (RS/LP immunophenotype, EBV, immunodeficiency, familial risk) | `h-pl1-disease` (b-pl1-bio) |
| HL: Clinical presentation | `h-pl1-disease` (b-pl1-present) |
| HL: Diagnostic work-up (Table 97.1) | `h-pl1-disease` (b-pl1-workup); NHL items in pedlym-nhl-radiation `h-pl3-stage` |
| HL: Staging systems (Table 97.2) | `h-pl1-disease` (b-pl1-stage), cross-ref to hodg-staging-early-stage for the staging table |
| HL: Prognostic factors, bulk definitions, Deauville, CHIPS | `h-pl1-disease` (b-pl1-bulk, b-pl1-stage, b-pl1-chips, b-pl1-ds-trap) |
| HL: General management (Tables 97.3, 97.4, 97.5) | `h-pl1-risk`, `h-pl1-low`, `h-pl1-int`, `h-pl1-high` (our own tables b-pl1-low-table, b-pl1-int-table) |
| HL: Combination chemotherapy (MOPP to ABVD, drug limits, sex-adapted, Bv, PD-1, frontline list) | `h-pl1-risk` (b-pl1-chemo-history, b-pl1-regimens) |
| Modern risk- and response-adapted therapy; COG and EuroNet risk groups | `h-pl1-risk` (b-pl1-groups, b-pl1-chemo-first) |
| Low-risk cHL (MDH90, GPOH-HD 95/2002, EuroNet-PHL-C1 TG-1, VAMP, POG DBVE/P9426, CCG 5942, AHOD0431) | `h-pl1-low`. Left out: MDH90 and POG DBVE/P9426 detail (historic, superseded by the trials taught) |
| Intermediate-risk cHL (GPOH-HD 2002 TG-2, EuroNet-PHL-C1 TG-2, POG 9425, AHOD0031 incl. PET2 and patterns of failure) | `h-pl1-int` |
| High-risk cHL (GPOH-HD 95, C1 TG-3, COG 59704, AHOD0831, AHOD1331, HLHR13, EuroNet-PHL-C2) | `h-pl1-high`. Left out: COG 59704 BEACOPP detail (superseded; toxicity noted only by drug principles) |
| NLPHL; refractory or relapsed HL | pedlym-hl-isrt-late-effects `h-pl2-nlphl` |
| Modern RT techniques, simulation, target delineation, dose, planning, complications | pedlym-hl-isrt-late-effects |
| HL: Future investigations (PET volume, ctDNA, host genetics) | left out: research directions only; AHOD2131 and S1826 covered in b-pl1-new |
| Non-Hodgkin lymphoma (all sub-headings) | pedlym-nhl-radiation |

## Media per section

- `h-pl1-disease`: none. A PA chest film showing the mediastinal ratio would teach bulk; Europe PMC search timed out (22 Dec 2026). Wanted later: CC BY chest radiograph with mediastinal/thoracic ratio drawn.
- `h-pl1-risk`: none. Tables carry it.
- `h-pl1-low`: none. Trial summary table.
- `h-pl1-int`: none. Trial summary table.
- `h-pl1-high`: none. Trials and text.

## Drafting notes (builder, 22 Dec 2026)

- Source: licensed Perez & Brady 8e ch. 97 (read once from Drive, copy deleted). Own words and own tables; book tables 97.3-97.5 not reproduced (our tables use different columns and selection).
- Consistent with hodg-staging-early-stage (Deauville, Lugano), hodg-isrt-advanced (ISRT, S1826) and hodg-nlphl-late-effects; cross-referred by exact title.

## Verify

1. EuroNet-PHL-C2: the 8e calls it ongoing. Results were reported after the book; numbers deliberately not quoted (b-pl1-c2). Reviewer: check the publication and add the main result if published. NCT number left out (8e prints NCT01026220; verify which is right).
2. AHOD0031 exploratory subgroup (anaemia plus bulky limited-stage disease did better with IFRT): from Friedman JCO 2014, not in the 8e text.
3. CHIPS citation: Schwartz CL et al., Pediatr Blood Cancer 2017; "about a quarter" (27% in 8e).
4. AHOD0431 citation Keller FG et al., Blood 2018; PET1 4-year EFS 88.2% vs 68.5% (all patients), 2-year 87% vs 65% in CR without RT, 4-year EFS 77.5% in CR without RT.
5. VAMP: Metzger ML et al., JAMA 2012 (5- and 10-year EFS 92.7% and 89.4%).
6. CCG 5942 long-term: Wolden SL et al., JCO 2012, no OS difference.
7. AHOD0031 patterns of failure: Dharmarajan KV et al., IJROBP 2015 (94% in initially involved sites).
8. AHOD0831: Kelly KM et al., BJH 2019; 165 patients; 4-year EFS 91.9%.
9. AHOD1331: 600 patients, age 2-21, 3-year EFS 92.1% vs 82.5%, RT 53.4% vs 56.8%; 9 Gy boost to sites avid at the end (8e wording "Deauville 3 to 5 at the final PET").
10. HLHR13: CR at ERA = Deauville 1-3 and 75%+ SPD reduction; 35% no RT; 3-year EFS 97.4%, OS 98.7%; 25.5 Gy RNRT.
11. EuroNet-PHL-C1 TG-2/3 (Lancet Oncol 2022): 5-year EFS about 90% (AR, no RT) and 87% (IR with RT), COPDAC-28 non-inferior to COPP; "about half avoided RT" inferred from 514 AR vs 773 IR in Table 97.4 (40%); reviewer may prefer "about 40%".
12. GPOH-HD 2002 TG-1: 93% vs 92% 5-year EFS; boosts to 30 Gy (<75% reduction) or 35 Gy (>100 mL).
13. InPOG-HL-15-01: design described only; no numbers. Check publication details.
14. Anthracycline cap 250 mg/m², bleomycin 60-100 U/m² (fibrosis >400 U/m²), etoposide 5 g/m²: from 8e.
