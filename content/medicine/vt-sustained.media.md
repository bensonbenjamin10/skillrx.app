# Media plan: vt-sustained (chapter 254, topic 1 of 1: wide-complex tachycardia and sustained monomorphic VT)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed (open licence, CC BY), no video. This topic holds the chapter's one active lesson (`b-vts-lesson`, a wide
regular tachycardia after an old infarct: sort the ECG signs, refuse verapamil, correct salts, then the ICD), closing
the wide-complex section.

- `h-vts-what`: none. Idiopathic VT patterns are a table; a 12-lead of RVOT or fascicular VT would help and is a
  candidate for a later pass (none found in the time cap).
- `h-vts-wct`: one picture. `b-vts-avd-image`, after `b-vts-signs`: a broad-complex tachycardia with arrowheads on
  dissociated P waves and arrows on a dominant R in aVR. Why: AV dissociation is the sign that proves VT and must be
  seen to be learnt. The VT in the source came from flecainide toxicity; the caption says so. Plus the lesson.
- `h-vts-acute`: none. The sequence is short text; an ALS chart would repeat arrest-resuscitation.
- `h-vts-prevent`: none. ICD indications are text; a device X-ray would be decorative.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| vt-av-dissociation-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC12342815.1/ytaf368f3.jpg | ECG of broad-complex tachycardia showing atrioventricular dissociation and a dominant R wave in aVR (Figure 3) | ECG: Eur Heart J Case Rep 2025;9(8):ytaf368, CC BY 4.0, via PMC | f32c8642118431e0eafa1f33c90ed91040406553790cc0696ec8fd82c236adf2 |

Licence checked on the PMC open-data JSON: `license_code` "CC BY". Size 760 x 423. No names, brands or faces.

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 254 (pages 1919 to 1922, the whole chapter range). Own words; no block-level pages,
  figures or quotations. Guidelines: ESC 2022 VA/SCD; AHA/ACC/HRS 2017 VA/SCD; ERC 2025 ALS; Brugada criteria
  (Circulation 1991).
- One topic for a 4-page chapter. Polymorphic VT, torsades, channelopathies, VF and storm management are in
  `vt-polymorphic-vf` (chapter 255); storm is named here only with its definition. Cross-refers arrest-resuscitation,
  lytes-potassium and the SCD note's ICD content without contradicting it (ICD lowers mortality more than amiodarone).
- Tuning: 4 sections, 33 blocks, 9 questions (2, 3, 2, 2), 18 cards (5, 5, 4, 4), one lesson of 4 steps, 7 minutes.
  Warm-up: `q-vts-history`, `q-vts-icd`.

## Verify

1. ESC 2022 classes: synchronised cardioversion first-line for tolerated SMVT when sedation risk is low (I);
   procainamide (IIa); amiodarone (IIb?). Classes for the drugs are not stated in the note.
2. ESC 2022: ablation over escalating AAD for recurrent SMVT in IHD despite amiodarone (I, VANISH); ablation as an
   alternative to ICD in IHD with tolerated SMVT and LVEF 40% or more in experienced centres (IIa).
3. ESC 2022 primary prevention: IHD, LVEF 35% or less, NYHA II-III, 3 months OMT (I); DCM (IIa) with risk markers.
4. ERC 2025 unstable tachycardia: up to 3 synchronised shocks, then amiodarone 300 mg over 10 to 20 minutes.
5. Wide-complex tachycardia: "about 80% VT, over 90% after MI".
6. QRS width cut-offs (over 140 ms RBBB-like, over 160 ms LBBB-like) and the northwest axis range.
7. India block: sarcoid mistaken for TB stated qualitatively; PM-JAY ICD package stated generally.

## Review (reviewer agent, 17 Dec 2026)

Confirmed:
1. ESC 2022 tolerated SMVT: cardioversion first-line when sedation risk is low (I); procainamide IIa; amiodarone IIb (classes not stated in note): correct.
2. ESC 2022: ablation over escalating AAD for recurrent SMVT in IHD despite amiodarone (I, VANISH); ablation as alternative to ICD in IHD, tolerated SMVT, LVEF 40% or more (IIa): correct.
3. ESC 2022 primary prevention: IHD, LVEF 35% or less, NYHA II-III, 3 months OMT (I); DCM IIa with risk markers: correct.
4. ERC 2025 / RC UK 2025 tachyarrhythmia algorithm: up to 3 synchronised shocks, then amiodarone 300 mg IV over 10 to 20 min, re-shock: correct.
5. 80% VT overall, over 90% after MI; QRS over 140 (RBBB) / over 160 ms (LBBB); northwest axis -90 to ±180: standard, kept.
6. Brugada 1991 four steps and Vereckei aVR criteria: correct.
7. India block general: kept.
Fixed: b-vts-icd-secondary said ESC 2022 gives class I ICD for any sustained VT with structural disease. ESC 2022 class I covers VF or not-tolerated VT; for tolerated VT in IHD the class I is AHA/ACC/HRS 2017, with ESC 2022 allowing ablation instead at LVEF 40% or more. Reworded. Storm definition (block and card) aligned with vt-polymorphic-vf: VT or VF, each needing termination.
Picture checked by eye and against source text (Eur Heart J Case Rep 2025 ytaf368, "Flecainide fallout"): broad-complex tachycardia about 124/min, QRS about 160 ms, arrowheads on dissociated P waves, arrows on dominant R in aVR. Caption, including flecainide toxicity, accurate.
