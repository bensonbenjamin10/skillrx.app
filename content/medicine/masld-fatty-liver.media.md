# Media plan: MASLD and MASH (topic 1 of 1, ch. 343)

One picture and one active lesson (`b-masld-lesson`: a diabetic patient through FIB-4, elastography and the treatment
plan). It is the chapter's only lesson.

- `h-masld-names`: none. The umbrella and the five criteria are a table and a list.
- `h-masld-course`: picture `b-masld-histo-image` after `b-masld-histo`: H&E of steatohepatitis with macrovesicular
  fat, ballooned hepatocytes and mild inflammation. Teaches what "ballooning", the feature that separates MASH from
  steatosis, looks like.
- `h-masld-assess`: the active lesson (the two-step pathway is learnt by doing). No picture: a FibroScan screen
  would add nothing to the table.
- `h-masld-treat`: none. Weight targets and drugs are tables.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| mash-steatosis-ballooning | https://pmc-oa-opendata.s3.amazonaws.com/PMC12843194.1/life-16-00156-g007.jpg | Liver biopsy with macrovesicular steatosis, hepatocyte ballooning and mild inflammation (Figure 7) | Biopsy: Life (Basel) 2026;16(1):156, CC BY 4.0, via PMC | 437333788ac34cce510b9007df8ee953e96915b2dce0229bc6de4ec527b7ca35 |

Licence checked on the PMC open-data JSON: `license_code` "CC BY". Size 745 x 562. No names or faces, no labels. The
source case is Barraquer-Simons lipodystrophy (NAS 6 in the source caption); the caption speaks only to what is
visible. Not previously used in content/medicine (sha256 grep). Considered and not used: Fig 8 of the same article
(trichrome, mild portal fibrosis only).

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, ch. 343, pages 2619-2623 (whole chapter); one topic because the chapter is 5 pages.
  Harrison's 21e uses NAFLD/NASH; the note uses the 2023 names and says so. No book PDF, no quotations.
- Cross-references: cirrhosis care, Baveno stiffness rules and HCC surveillance point to the cirrhosis notes; FIB-4
  1.3 / 2.67 matches `cirrhosis`; MetALD thresholds match `ald-alcohol-liver-disease`.
- Tuning: 33 blocks, 8 questions, 19 cards, 1 lesson (4 steps, 5 minutes), 1 picture.

## Verify

1. Delphi 2023 cardiometabolic criteria as listed (BMI 25 / 23 Asian; waist 94 / 80; glucose 100, 2-h 140, HbA1c
   5.7; BP 130/85; TG 150; HDL 40 / 50).
2. Global prevalence "about 3 in 10 adults"; India 38% adults and about a third of children (Shalimar 2022).
3. Progression one stage per about 7 years in MASH, about 14 in steatosis (Singh 2015 meta-analysis).
4. AASLD 2023 vs EASL 2024 case-finding groups (obesity with one vs two other risk factors).
5. VCTE cut-offs 8 and 12 kPa; FIB-4 2.0 for 65 or older; FIB-4 unreliable under 35; ELF 9.8.
6. MAESTRO-NASH: MASH resolution 25.9% / 29.9% vs 9.7%; fibrosis 24.2% / 25.9% vs 14.2%; dose 80 / 100 mg at
   100 kg; FDA accelerated approval March 2024; statin dose limits and gemfibrozil (CYP2C8) interaction.
7. ESSENCE part 1: 62.9% vs 34.3% and 36.8% vs 22.4% at 72 weeks; FDA accelerated approval August 2025.
8. EASL 2024 position on vitamin E and pioglitazone (not recommended as MASH-targeted therapy); AASLD 2023 allows
   pioglitazone in T2D.
9. Weight loss bands 5 / 7-10 / 10% and lean MASLD 3-5% (AASLD 2023).
10. Statins avoided only in decompensated (Child-Pugh C) cirrhosis.
11. India: INASL 2023 guidance title and Asian waist cut-offs (90 / 80 cm); NAFLD added to NPCDCS in 2021 ("one of
    the first countries"); saroglitazar DCGI approval 2020 for non-cirrhotic NASH, not approved elsewhere.

## Review (reviewer agent, 15 Dec 2026)

Confirmed: 1 (Delphi 2023 criteria), 2 (Shalimar 2022: 38.6% adults, 35.4% children), 3 (Singh 2015: 7.1 / 14.3 years),
4 (AASLD 2023: FIB-4 for T2D, prediabetes, two or more metabolic risk factors or steatosis; EASL 2024: one), 5, 6
(MAESTRO-NASH figures, FDA accelerated approval March 2024), 7 (ESSENCE; FDA accelerated approval August 2025),
9, 10. FIB-4 1.3/2.67 and Baveno rule of five match `cirrhosis`.

India status added: CDSCO approved semaglutide 2.4 mg (Wegovy) for non-cirrhotic MASH with moderate to advanced
fibrosis in July 2026 (Medical Dialogues, 19 Jul 2026); resmetirom not approved in India (Torrent phase 3 under way,
Medical Dialogues, 26 May 2026). Saroglitazar wording changed from "not approved elsewhere" to "not approved in the US
or Europe" (approval in other markets not verified).

Still uncertain: 11, "one of the first countries" (MoHFW 2021 claims "first"); INASL 2023 Asian waist 90/80 cm.
