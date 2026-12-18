# Media plan: lipid-disorders (Harrison's 21e ch. 407, topic 1 of 2)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures placed.
The chapter's one active lesson is in `lipid-treatment` (the LDL ladder after an MI); none here.

- `h-lipid-transport`: none. The pathways are text and a particle table; a schematic of the exogenous and endogenous
  routes could be added later as an own Decode-style diagram (origin `own`), not sourced here.
- `h-lipid-ldl`: one picture, `b-lipid-achilles-image`, after `b-lipid-fh-signs`: a clinical photograph of an Achilles
  tendon xanthoma. Why: the most specific FH sign is something to look for and feel; a picture shows its shape.
- `h-lipid-tg`: one picture, `b-lipid-eruptive-image`, after `b-lipid-tg-signs`: eruptive xanthomas on the arm and
  thigh in severe hypertriglyceridaemia with pancreatitis. Why: a skin sign that leads to the diagnosis.
- `h-lipid-low`: none. Rare disorders are a table; no picture teaches them better.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| lipid-achilles-tendon-xanthoma | https://pmc-oa-opendata.s3.amazonaws.com/PMC10071761.1/13018_2023_3757_Fig1_HTML.jpg | Clinical photograph of an Achilles tendon xanthoma (Figure 1) | Photo: J Orthop Surg Res 2023;18:274, CC BY 4.0, via PMC | a25f1658c6afaeab93770926a6732f5c2bc872c9da084511a297bee2218f23af |
| lipid-eruptive-xanthoma-arm-thigh | https://pmc-oa-opendata.s3.amazonaws.com/PMC11111605.1/CCR3-12-e8926-g003.jpg | Eruptive xanthomas on the arm and thigh in severe hypertriglyceridaemia (Figure 1) | Photo: Clin Case Rep 2024;12(6):e8926, CC BY 4.0, via PMC | 194b1b8d7c4f01c54b92e8709d08c012477a4ea030f2dcaac84759f21719e1ff |

- Achilles: 707 × 945 px; `license_code` "CC BY". Source caption: "Pre-operative clinical photograph of the ankle
  showing the xanthoma of the Achilles tendon." The paper does not state the patient's lipid diagnosis, so the caption
  does not call it FH. Skin shows surgical prep; no face or brand.
- Eruptive: 661 × 664 px; `license_code` "CC BY". Source caption: "Xanthomatous eruptions on extensor surface of the
  arms (A); Xanthomatous eruptions on thigh (B)." Patient had uncontrolled type 2 diabetes and pancreatitis. No face.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 407, `source.pages` 3135-3149 (whole chapter, shared with lipid-treatment). Own words.
- Split: this topic = lipoproteins, primary and secondary dyslipidaemias, FH, Lp(a), hypertriglyceridaemia and
  pancreatitis, rare low-lipid states. `lipid-treatment` = risk, targets, drugs.
- Tuning: 4 sections, 38 blocks, 7 questions, 15 cards, 2 pictures, no lesson. Warm-up `q-lipid-dutch`,
  `q-lipid-pancreatitis`. Aliases avoid the printed title.

## Verify

1. Heterozygous FH prevalence "about 1 in 300" (meta-analyses 1 in 311); homozygous 1 in 300,000.
2. Dutch Lipid Clinic Network points and LDL bands as tabled (mg/dL conversions 155/190/250/330).
3. Cascade screening yield "about one new case for every two relatives tested" (first-degree relatives share 50%).
4. ESC/EAS 2025 focused update: Lp(a) above 50 mg/dL (about 105 nmol/L) as risk enhancer, measure once in all adults;
   180 mg/dL (430 nmol/L) FH-like risk from 2019. EAS 2022 uses above 50 mg/dL (125 nmol/L).
5. ICMR-INDIAB (Anjana 2023): "about four in five adults with at least one lipid abnormality"; low HDL and high TG the
   commonest. Check figures if quantified later.
6. LAI Lp(a) statement: test once, 50 mg/dL or more as risk enhancer; "Indians may have higher Lp(a)" kept hedged.
7. Hypertriglyceridaemia causes about 1 in 10 acute pancreatitis cases; risk rises steeply above 1000 mg/dL.
8. Olezarsen (FDA 2024) and volanesorsen (EU) approved for FCS; plozasiran not named.
9. Lipaemic samples masking a raised amylase: classic teaching, assay-dependent.
10. Evinacumab and lomitapide for HoFH; FCS fat intake 10 to 15% of energy.

## Review (reviewer agent, 15 Dec 2026)

- Confirmed: Dutch Lipid Clinic points and bands; ESC/EAS 2025 focused update: Lp(a) >50 mg/dL (~105 nmol/L) risk-refining, measure once (IIa); 2026 ACC/AHA dyslipidemia guideline: measure Lp(a) once, >=50 mg/dL a risk enhancer.
- Fixed: Lp(a)HORIZON (AHA Nov 2026): pelacarsen cut Lp(a) 78% with no reduction in events; text and q-lipid-lpa updated. Plozasiran (FDA Nov 2025) added to APOC3 drugs for FCS. Guideline list now cites the 2026 ACC/AHA guideline instead of 2018.
- Left as written: items 1, 3, 5, 7, 9, 10 (standard figures).
