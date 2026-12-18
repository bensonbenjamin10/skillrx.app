# Media plan: ennutr-enteral-parenteral (chapter 335, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures (picture pass, 18 Dec 2026),
no video, no active lesson (the chapter's one decision sequence, route choice, is taught by a table and two
questions; refeeding, the best case-shaped decision, has its lesson in `malnut-assessment-refeeding`).

- `h-en-choose`: none. The route decision is a table; a picture would be decorative.
- `h-en-tubes`: `b-en-ng-bronchus-xray` then `b-en-ng-correct-xray`, after `b-en-ng-check`: a chest X-ray of a feeding
  tube in the right main bronchus, then one correctly in the stomach (tip and side port below the diaphragm), from the
  same article. They teach the X-ray check the text asks for. Picture pass 18 Dec 2026; CC BY 4.0, 1600 x 1452 and
  1599 x 1351, no face, no name (side markers and "portable upright" labels only).
- `h-en-pn`: none. A photo of a three-chamber bag would show a brand; the complications table carries the teaching.
- `h-en-ifald`: none. IFALD histology (steatosis, cholestasis) would add little for this audience.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| ng-tube-right-bronchus-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13629512.1/cureus-0018-00000115588-i03.webp | Chest X-ray of an enteric feeding tube misplaced into the right main bronchus (Figure 3) | Radiograph: Cureus 2026;18(9):e115588, CC BY 4.0, via PMC | 00f25ae1bbd7bdcac0bfb05e90f76edb8c6ca7789fae535444fb686c37cdbcc0 |
| ng-tube-gastric-position-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13629512.1/cureus-0018-00000115588-i01.webp | Chest and abdominal X-ray of an enteric feeding tube correctly placed in the stomach (Figure 1) | Radiograph: Cureus 2026;18(9):e115588, CC BY 4.0, via PMC | 36e5e43db3ac45cec571224612429bb7f80383217004870ab9c8e3ee853af12c |

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e chapter 335; `source.pages` is the whole chapter, 2539 to 2545. No block-level pages.
- Cross-references, not repeated: early enteral feeding, calorie build-up and protein in the ICU in
  `icu-critical-care-essentials` (named once in `b-en-icu-xref`); refeeding syndrome in
  `malnut-assessment-refeeding`; short bowel in `malabs-sprue-sibo-short-bowel`.
- Tuning: 4 sections, 34 blocks, 8 questions (2, 3, 2, 1), 18 cards (4, 5, 5, 4). Warm-up `q-en-ngcheck`,
  `q-en-crbsi`.

## Verify

1. NG position: aspirate pH 5.5 or below; X-ray read by a trained clinician; whoosh and bubble tests banned (NHS
   Improvement alert 2016, NPSA 2011).
2. ESPEN 2023 ICU: PN within 3 to 7 days when enteral feeding is impossible or inadequate (consistent with
   `icu-critical-care-essentials`).
3. ASPEN/SCCM 2016: no routine gastric residual volumes, or tolerate up to 500 mL.
4. Energy per gram: dextrose monohydrate 3.4 kcal/g, amino acids 4, lipid 9; 20% emulsion about 2 kcal/mL
   (includes glycerol and phospholipid).
5. Triglyceride threshold for reducing lipid "about 400 mg/dL" (ASPEN uses 400; some guidance uses 4.5 mmol/L).
6. ESPEN intestinal failure types 1 to 3 (Pironi, Clin Nutr 2016).
7. IFALD soybean lipid limit under 1 g/kg a day; cycling 12 to 16 hours.
8. American Geriatrics Society 2014 position on feeding tubes in advanced dementia.
9. ESPEN home enteral nutrition guideline 2020 on blenderised tube feeds.
10. NG up to 4 to 6 weeks, PEG beyond (NICE CG32 and ESPEN).

## Review (reviewer agent, 17 Dec 2026)

All Verify items consistent with the named sources; no fact changed.
1. NG pH 5.5 or below and X-ray; whoosh/bubble tests unsafe (NHS Improvement 2016 alert): confirmed.
2. ESPEN 2023 ICU: PN within 3-7 days when EN contraindicated or inadequate, earlier if severely malnourished:
   matches `icu-critical-care-essentials` word for word in substance.
3. ASPEN/SCCM 2016: no routine GRV, or do not hold feeds below 500 mL: confirmed.
4-5. 3.4 / 4 / 9 kcal/g, 20% emulsion 2 kcal/mL, TG ~400 mg/dL (4.5 mmol/L) threshold: confirmed.
6-7. ESPEN types 1-3 (Pironi 2016); soybean lipid at or below 1 g/kg/day and cycling for IFALD: confirmed.
8-10. AGS 2014, ESPEN HEN 2020 blenderised feeds, NG up to 4-6 weeks: confirmed.
Cross-check: energy 25-30 kcal/kg and refeeding wording agree with `malnut-assessment-refeeding`; protein 1.0-1.5
here vs 1.2-1.5 for the malnourished there is intentional, not a contradiction. No pictures.
