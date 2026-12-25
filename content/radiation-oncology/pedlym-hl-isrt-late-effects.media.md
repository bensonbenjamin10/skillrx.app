# Media plan: pedlym-hl-isrt-late-effects (topic 2 of 3, chapter 97, Perez & Brady 8e)

## Coverage map (chapter 97 sub-headings -> this topic)

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Introduction; historic extended fields | `h-pl2-fields` (b-pl2-history) |
| Modern techniques of RT (IFRT to INRT/ISRT; relapse patterns; Figure 97.1) | `h-pl2-fields` (b-pl2-relapse-sites, b-pl2-inrt-isrt) |
| Sequence of therapy; pre-chemotherapy RT for airway or SVC | `h-pl2-fields` (b-pl2-emergency) |
| Radiation simulation (contrast, 4D, DIBH, gating, arm position, humeral heads, breast) | `h-pl2-plan` (b-pl2-sim, b-pl2-arms, b-pl2-arms-trap) |
| RT target delineation (pre/post GTV, CTV, >5 cm apart, ITV 1.5-2 cm, PTV; Figure 97.2) | `h-pl2-plan` (b-pl2-volumes) |
| RT dose (15-30 Gy, COG 21 Gy/14, boosts, AHOD2131 30 Gy) | `h-pl2-plan` (b-pl2-dose, b-pl2-dose-why) |
| RT planning (IMRT/VMAT, protons, MSKCC IMRT and Florida proton second-cancer data, low-dose volumes) | `h-pl2-plan` (b-pl2-technique, b-pl2-lowdose) |
| NLPHL (late relapse, surgery alone, AHOD03P1, EuroNet-PHL-LP1) | `h-pl2-nlphl` (b-pl2-nlphl) |
| Refractory or relapsed HL (prognostic factors, IV, IGV, Bv-gem, CheckMate 744, RT with ASCT) | `h-pl2-nlphl` (b-pl2-relapse, b-pl2-cm744) |
| Complications: acute effects | `h-pl2-late` (b-pl2-acute) |
| Late effects: musculoskeletal, cardiovascular, pulmonary, thyroid, pelvis (gonads), second malignant neoplasms | `h-pl2-late` (b-pl2-msk, b-pl2-heart, b-pl2-lung-thyroid, b-pl2-gonad, b-pl2-smn) |
| Survivorship surveillance | `h-pl2-late` (b-pl2-screen, from COG LTFU v6 and IGHG; not in the 8e) |

## Media per section

- `h-pl2-fields`: none placed. The field-evolution diagram already used in hodg-isrt-advanced (b-hodg2-fields-image) covers it; cross-referred rather than repeated.
- `h-pl2-plan`: b-pl2-dosebath-image (reviewer, 22 Dec 2026): dose difference maps, photon arcs vs protons, young patients with mediastinal HL; teaches the low-dose bath in b-pl2-technique and b-pl2-lowdose. Still wanted later: a CC BY pre-chemo GTV vs CTV contour pair.
- `h-pl2-nlphl`: none; text.
- `h-pl2-late`: none; surveillance table.

## Verify

1. COG LTFU Guidelines v6.0 (2023): breast MRI plus mammogram yearly from age 25 or 8 years after chest RT of 10 Gy or more, whichever later. Echocardiogram interval "every 2 to 5 years by combined dose" is a simplification of the COG/IGHG risk tables; colorectal row deliberately unquantified.
2. Anthracycline 100 mg/m² ~ 10.5 Gy mean heart dose: the 8e cites "a recent review" without naming it in the text; check the reference (possibly Bates JE et al., JCO 2019, CCSS).
3. Travis LB et al., JNCI 2005 for the 1.4% / 11.1% / 29.0% cumulative breast cancer risks (40 Gy at 25, no alkylators).
4. Constine LS et al., Cancer 1984: TSH raised in 4/24 (17%) at 26 Gy or less vs 74/95 (78%) above; CCSS hypothyroidism RR 17.1 (Sklar, JCEM 2000).
5. AHOD03P1: Appel BE et al., JCO 2016 (52 observed, 5-year EFS 77%; 135 AV-PC, 11 irradiated, EFS 88.8%, OS 100%).
6. Cole PD et al., Lancet Oncol 2018 (Bv-gemcitabine, CR 67%); AHOD00P1 IV response 72% (author not named).
7. CheckMate 744: Harker-Murray P et al., Blood 2023 (standard risk: CMR 94%, 1-year PFS 91%); low-risk RT-only consolidation 3-year PFS about 95% (8e quotes EFS 87%, PFS 95%).
8. Late Effects Study Group: 42% menopausal by 31 vs 5% (alkylators plus subdiaphragmatic RT).
9. MSKCC IMRT (about 300 children, median 11.2 years) and University of Florida protons (1,713 children, 1.5 per 1,000 person-years): from the 8e.
10. Statement that population data show breast cancer risk after modern small-field RT no higher than chemotherapy alone: 8e (study not named in the text).
11. Apollo Proton Cancer Centre (Chennai) and the TMC ACT clinic: institutional facts, verify current names.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| hodgkin-paeds-photon-proton-dosebath | https://pmc-oa-opendata.s3.amazonaws.com/PMC6721251.1/13014_2019_1360_Fig6_HTML.jpg | Dose difference maps, photon arc plans versus protons, mediastinal Hodgkin lymphoma in young patients (Figure 6) | Planning CT: Radiat Oncol 2019;14:157, CC BY 4.0, via PMC | 805c4e831d875e1645defe78088f16742f7853f033205867a1979d6ab52a7712 |

Licence checked in PMC6721251.1.json: license_code "CC BY". 778 x 449 px (long side 778). Axial CT dose washes only; no faces, no brand names (only planning-system series labels). Source article: Advantage of proton-radiotherapy for pediatric patients and adolescents with Hodgkin's disease, Radiat Oncol 2019;14:157.

## Reviewer pass (independent reviewer, 22 Dec 2026; chapter 97 read once from Drive, copy deleted)

- Coverage map checked against the chapter: complete. Originality: CTV sentence in b-pl2-volumes reworded (was close to the 8e wording on displaced, not invaded, tissue).
- Verify 1 COG LTFU v6.0 (October 2023), checked in the comprehensive PDF (childrensoncologygroup.org) and DeVine et al. JAMA Oncol 2025;11(5):544-553: breast (section 73) mammogram plus breast MRI yearly from 8 years after chest/axillary RT or age 25, whichever later, with NO dose floor in v6 (10 Gy or more listed as a higher-risk factor) -> table, q-pl2-breast, c-pl2-breast and summary corrected from "10 Gy or more". Echocardiogram: none if anthracycline <100 mg/m2 and heart-exposing RT <15 Gy; every 5 years for moderate exposure; every 2 years for >=250 mg/m2, >=30 Gy, or >=100 mg/m2 plus >=15 Gy -> table row rewritten (was "every 2 to 5 years by combined dose"). Colorectal (section 86): colonoscopy every 5 years or multitarget stool DNA every 3 years from 5 years after RT or age 30, whichever later; no dose threshold -> row rewritten. Thyroid: TSH and free T4 yearly, more often during rapid growth -> confirmed.
- Verify 2 anthracycline equivalence: the 8e's "recent review" is the PENTEC cardiac review (Bates JE et al., Int J Radiat Oncol Biol Phys): each 100 mg/m2 -> heart failure HR 1.93, equivalent to about 10.5 Gy mean heart dose. b-pl2-heart, q-pl2-anthra and c-pl2-anthra now say 10.5 Gy and name heart failure as the endpoint.
- Verify 7 CheckMate 744: standard risk confirmed (Harker-Murray, Blood 2023;141(17):2075-2084: CMR 94% before consolidation, 1-year PFS 91%). Low-risk cohort now published: Daw S et al., JAMA Oncol 2025: 28 patients, ISRT 30-30.6 Gy, 3-year PFS 95%, EFS 87%; added to b-pl2-cm744.
- Verify 3, 4, 5, 6, 8, 9, 10: match the 8e text (Constine 17%/78%, CCSS RR 17.1, Travis 1.4/11.1/29.0%, AHOD03P1 77% and 88.8%, LESG 42% vs 5%, MSKCC 11.2 years, Florida 1,713 and 1.5/1,000 PY).
- Verify 11 (Apollo Proton Cancer Centre; TMC ACT clinic): not re-checked; names unchanged.
