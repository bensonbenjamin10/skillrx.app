# Media plan: acute myeloid leukaemia, diagnosis, risk and treatment (topic 1 of 2, chapter 104)

One line per level-1 section: its media, or none and why (`docs/agents/content-media.md` §1). 1 picture placed, no
video. No active lesson here: the chapter's one lesson is in `aml-apl-emergencies` (the APL patient), where a
step-by-step case teaches best.

- `h-aml-present`: none. Gum hypertrophy or a chloroma photo was considered, but no open-licence image without an
  identifiable face was found within the time cap; the list and the trap carry it.
- `h-aml-diagnosis`: one picture, `b-aml-smear-image` after `b-aml-acute-table`: marrow myeloblasts with an Auer rod
  (micrograph). Teaches what a myeloblast and an Auer rod look like, the one finding that proves myeloid.
- `h-aml-risk`: none. Classification and ELN risk are tables; a karyotype picture would not teach the risk groups.
- `h-aml-fit`: none. Regimens are text and a table.
- `h-aml-unfit`: none. Drug choice by mutation is a table.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| aml-myeloblasts-auer-rod | https://pmc-oa-opendata.s3.amazonaws.com/PMC10965747.1/CCR3-12-e8717-g006.jpg | Bone marrow myeloblasts with an Auer rod in AML (Figure 1) | Aspirate: Clin Case Rep 2024;12(4):e8717, CC BY 4.0, via PMC | aa000cadb7eecd6bb1ee903117b8d3bbc33fda7aecaeef0d333a8b5904709b31 |

661 x 402 px (long side passes 640). Licence read from the S3 JSON: `license_code` "CC BY".

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 104 (pages 809 to 817, whole chapter as `source.pages`). No block-level pages,
  figure numbers or quotations; written from knowledge of the chapter and the named guidelines, no book PDF.
- Scope: presentation, diagnosis, WHO 2022 / ICC, ELN 2022, fit and unfit treatment, relapse. APL, leukostasis,
  tumour lysis and febrile neutropenia are taught in topic 2 (`aml-apl-emergencies`) and referred to in
  `b-aml-support`. Sepsis bundle referred to the note on sepsis management (`sepsis-management`).
- Tuning: 39 blocks, 8 questions (at most 2 per section), 19 cards, 1 picture.

## Verify

1. Median age at diagnosis "close to 68" (SEER) and India "often in the 40s" (Indian single-centre series).
2. WHO 2022: BCR::ABL1 and CEBPA still need 20% blasts; ICC: 10% threshold, MDS/AML 10 to 19%, TP53 category.
3. ELN 2022 table entries, especially that CBF AML with KIT stays favourable and any FLT3-ITD is intermediate.
4. 7+3 doses (cytarabine 100 to 200 mg/m2, daunorubicin 60 to 90, idarubicin 12) and "60 to 80% CR in younger".
5. Quizartinib maintenance (QuANTUM-First) and gemtuzumab benefit concentrated in favourable/intermediate risk.
6. CPX-351 age band "roughly 60 to 75" (trial enrolled 60 to 75).
7. VIALE-A medians (about 14.7 vs 9.6 months OS; composite CR 66% vs 28%).
8. Venetoclax with posaconazole: dose 70 mg (label: reduce to 70 mg with posaconazole in ramp-up and steady state);
   ramp-up over 3 days and white count below 25,000/mm3 before starting.
9. Menin inhibitors: revumenib (FDA 2024 KMT2A, 2025 NPM1) and ziftomenib (NPM1, FDA approval 2025): confirm
   current approvals and that both are licensed only for relapsed or refractory disease.
10. ICMR AML consensus document: confirm it exists under that name and year; Indian induction-death and
    carbapenem-resistance claims are general statements from Indian series, not a single source.
11. Platelet transfusion threshold below 10,000/mm3 (prophylactic) and posaconazole prophylaxis in induction.

### Reviewer checks (15 Dec 2026)

1. **Fixed**: SEER median age is 69; text now "close to 70". 2-3. WHO 2022 / ICC thresholds and ELN 2022 table
   (Döhner, Blood 2022) confirmed, including KIT-mutated CBF favourable and any FLT3-ITD intermediate. 4-7. 7+3 doses,
   RATIFY, QuANTUM-First (ITD only), CPX-351 (trial age 60 to 75), VIALE-A (OS 14.7 vs 9.6 months; composite CR
   66% vs 28%) confirmed. 8. Venetoclax label: 70 mg with posaconazole; 3-day AML ramp; WBC below 25,000 confirmed.
   9. **Fixed**: revumenib (KMT2A Nov 2024, NPM1 Oct 2025) vs ziftomenib (NPM1 only, FDA Nov 2025); table now says so.
   10. **Removed** the "ICMR Consensus Document for Management of AML" source: could not verify that title.
   11. Confirmed. **Fixed**: ELN CR definition has no transfusion-independence criterion; replaced with "no
   circulating blasts" in the pearl and card. AML smear picture (PMC10965747) looked at: a real photomicrograph.
