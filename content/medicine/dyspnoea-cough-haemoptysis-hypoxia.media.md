Covers ch. 37, 38, 39, 40, pages 263-274

# Media plan: Breathlessness, cough, haemoptysis and cyanosis: the bedside approach (grouped note, Harrison's 21e ch. 37, 38, 39 and 40)

Wave 3 light note. One picture, no video, no active lesson. `source.pages` stays within ch. 37 (Dyspnea, 263-266) as
the validator requires; the note also draws on ch. 38 (Cough, 267-269), ch. 39 (Hemoptysis, 270-271) and ch. 40
(Hypoxia and Cyanosis, 272-274). Only ch. 37 is in book.json.

- `h-dy-dysp`: none, why: the approach is a system table; no single picture teaches breathlessness.
- `h-dy-cough`: none, why: cough is history and tests; the flags table carries it.
- `h-dy-haem`: none, why: a CT angiogram or embolisation image would teach, but the aspergilloma and bronchiectasis
  notes are the better home; skipped within the 20-minute cap.
- `h-dy-cyan`: one photo, `b-dy-clubbing-image` (clubbing of the fingers). A tongue photo of central cyanosis would
  teach more but none with a CC BY licence and no identifiable face was found in time.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| clubbing-fingers-child | https://pmc-oa-opendata.s3.amazonaws.com/PMC10158401.1/pg9-3-e234-g001.jpg | Clubbing of the fingers (Figure 1) | Photo: JPGN Rep 2022;3(3):e234, CC BY 4.0, via PMC | e7e4cac5485552fb443af0b5e2f19170888b98e05769a20f9af7776b4fb7314b |

Licence read from PMC10158401.1.json: `license_code` "CC BY". 800 x 1067 px. Hand only, no face, no brand.

## Drafting notes (builder, 17 Dec 2026)

- Original writing from Harrison's 21e ch. 37 to 40, ERS 2020 and CHEST 2018 chronic cough guidance, NTEP.
- Not repeated, cross-referred by exact title: "Respiratory physiology at the bedside: spirometry, DLCO, the A-a
  gradient and chest procedures"; "Heart failure: symptoms, stages and diagnosis"; "Bronchiectasis in adults: causes,
  diagnosis and long-term care"; "Diagnosing tuberculosis, active and latent"; "Congenital heart disease in adults:
  shunts, coarctation, repaired Fallot and Eisenmenger".
- Tuning: 4 sections, 23 blocks, 5 questions (1, 2, 1, 1), 12 cards (3, 2, 3, 4), 1 picture, 0 lessons.
  Warm-up: `q-dy-system`, `q-dy-massive`.

## Verify

1. Chronic cough cut-offs: acute < 3 weeks, subacute 3-8 weeks, chronic > 8 weeks (CHEST 2018; ERS 2020).
2. ACE inhibitor cough: onset any time after starting; resolves within 1-4 weeks of stopping, occasionally up to 3 months.
3. NTEP presumptive pulmonary TB: cough >= 2 weeks or other symptoms or any CXR abnormality; cough of any duration in
   PLHIV, contacts and other high-risk groups (confirm current NTEP wording and the module year cited).
4. Life-threatening haemoptysis: volume definitions 100-600 mL/24 h; ETT >= 8 mm; bronchial arteries source in about
   90%; tranexamic acid (nebulised or IV) as adjunct.
5. Chest X-ray normal in a sizeable share (often quoted 20-30%) of patients with haemoptysis.
6. Paragonimiasis endemic in north-east India (Manipur, Arunachal Pradesh, Nagaland), from crabs and crayfish.
7. Cyanosis threshold about 4-5 g/dL deoxygenated haemoglobin in capillaries; methaemoglobin ~1.5 g/dL visible.
8. Methaemoglobinaemia SpO2 plateau about 85%; methylene blue 1-2 mg/kg IV over 5 min; avoid in G6PD deficiency.
9. Schamroth sign; COPD alone does not cause clubbing.
10. Platypnoea-orthodeoxia with hepatopulmonary syndrome and interatrial shunt.

## Review (reviewer agent, 17 Dec 2026)

Confirmed: 1 (ERS 2020, Eur Respir J 55:1901136: acute < 3 wk, subacute 3-8, chronic > 8; low-dose morphine and
gabapentin conditional); 2 (CHEST 2006/2018: 1-4 weeks, up to 3 months); 4 (Davidson & Shojaee, Respiration 2020,
PMC7132983: bronchial arteries ~90%, ETT >= 8.0 mm, bleeding side down, TXA as temporising adjunct, BAE first line);
6, 7, 8, 9, 10 (standard texts; methylene blue and 85% plateau match "Thalassaemias, HbE and methaemoglobinaemia").
Fixed: NTEP presumptive TB rewritten to match "Diagnosing tuberculosis, active and latent" (any one of cough/fever
>= 2 wk, weight loss, haemoptysis, CXR change; any symptom in PLHIV; unexplained cough of any duration in high-risk
groups per ntep.in); card c-dy-ntep to match. Massive-haemoptysis volume range set to 100-1,000 mL, as in the
bronchiectasis note. q-dy-methb: PaO2 now on room air (100 mmHg on high-flow O2 would imply a gradient).
Picture looked at: child's hand, bulbous tips, no face or brand; sheet is pale blue (alt fixed, "left" dropped);
caption no longer claims the nail-fold angle is visible. sha256 and CC BY re-checked from S3.
No BTS or ACCP haemoptysis guideline exists as such; reviewed against the review above. Item 5 (normal CXR share)
not verified; the note gives no number. Uncertain: none.
