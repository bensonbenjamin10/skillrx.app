# Media plan: gastric cancer (Harrison's 21e ch. 80, topic 2 of 2)

2 pictures placed, no video, 1 active lesson (`b-gca-lesson`, the chapter's only lesson: weight loss and early
satiety from endoscopy to staging laparoscopy and the biomarker-chosen regimen).

- `h-gca-cause`: one picture. After `b-gca-lauren`: H&E of signet-ring cell carcinoma, poorly cohesive cells with
  eccentric nuclei, arrowed (kind: micrograph). Teaches the diffuse type the table describes.
- `h-gca-dx`: one picture. After `b-gca-endo`: endoscopy with dye of a 15 mm Paris 0-IIa+IIc early gastric cancer,
  margin outlined (kind: photo). Teaches how subtle early cancer looks and what ESD removes.
- `h-gca-rx`: none. Operations and regimens; a picture would be decorative.
- `h-gca-adv`: none placed; the lesson carries the biomarker choice. Wanted: CT of linitis plastica.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| ugica-signet-ring-he | https://pmc-oa-opendata.s3.amazonaws.com/PMC13518105.1/cureus-0018-00000115251-i10.webp | Signet-ring cell gastric adenocarcinoma, H&E at high power (Figure 10) | Micrograph: Cureus 2026;18(8):e115251, CC BY 4.0, via PMC | cdc39ac046df2983b84472e98fe5cf90410c042eb98150fb418e20f073595343 |
| ugica-early-gastric-cancer-endoscopy | https://pmc-oa-opendata.s3.amazonaws.com/PMC13518105.1/cureus-0018-00000115251-i04.webp | Superficial antral gastric cancer with chromoendoscopy (Figure 4) | Endoscopy: Cureus 2026;18(8):e115251, CC BY 4.0, via PMC | 66dc9841e56977b68243afd9ff7a22c238c02d2cfe891a8cc9062a6e81b5279c |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 80; `source.pages` 626 to 635. Guidelines cited by name only.
- Tuning: 4 sections, 37 blocks, 6 questions (1, 2, 1, 2), 18 cards, 2 pictures, 1 lesson (4 steps).
- Cross-references in words: the note on H. pylori and gastritis (`pud-h-pylori`, Correa cascade, OLGA, who to
  test) and the note on peptic ulcer disease (`pud-ulcer-disease`, biopsy and re-scope of gastric ulcers). CDH1
  agrees with `breastca-risk-screening`.

## Verify

1. Gastric cancer fifth commonest worldwide (GLOBOCAN 2022).
2. Mizoram/Aizawl among India's highest gastric cancer rates; Phukan et al. Br J Cancer 2006 citation; Chennai and
   Bengaluru ranking in men.
3. Hereditary share 1 to 3%; CDH1 lifetime risks (IGCLC 2020).
4. At least 6 biopsies; re-scope gastric ulcer at 8 to 12 weeks.
5. ESD absolute criteria (Japanese guideline 2021): differentiated, cT1a, UL0, wording "classically up to 2 cm".
6. D2 with at least 16 nodes (AJCC/NCCN 16 or more).
7. FLOT4 median OS 50 vs 35 months; MATTERHORN (2025) EFS benefit of durvalumab plus FLOT, and OS status.
8. Biomarker prevalences: HER2 15 to 20%, CPS 5 or more about 60%, MSI-high about 5% advanced, claudin 18.2 about
   35 to 40%. Nivolumab label thresholds (EMA CPS 5; FDA 2025 restriction to PD-L1 1 or more).
9. KEYNOTE-811 benefit limited to CPS 1 or more (FDA 2025 label).
10. Indian sources: Tata Memorial EBM gastric cancer volume; ICMR consensus document for gastric cancer (exists?
    year).

## Review (reviewer agent, 15 Dec 2026)

Confirmed: 1 (GLOBOCAN 2022 fifth), 5, 6 (NCCN 16 or more nodes), 7 (FLOT4 50 vs 35 mo; MATTERHORN NEJM 2025 EFS
benefit, text claims EFS only), 8 (HER2 15 to 20%, CPS 5+ about 60%, CPS 1+ about 80%, MSI about 5%, CLDN18.2 about
38%), 9 (KEYNOTE-811 CPS 1 or more), 3 (IGCLC 2020).

Fixed:
- 2: Phukan citation is J Gastroenterol 2006;41:418-24 (diet), not Br J Cancer.
- 8: PD-L1 row said CPS 5 or more; FDA (May 2025) labels for nivolumab and pembrolizumab now require CPS 1 or
  more, EMA nivolumab CPS 5. Row, table and lesson step updated.
- Consistency with pud-ulcer-disease: endoscopy age threshold now 60 (ACG/CAG) with Indian practice about 45;
  re-scope of gastric ulcer made selective (few biopsies, suspicious ulcer, persisting symptoms), and q-gca-ulcer
  stem now says two biopsies. ACG PUD reference replaced by ASGE 2010 PUD endoscopy guideline.

Still uncertain: 10 (ICMR gastric consensus document, year unknown, cited without year); Chennai/Bengaluru rank.
