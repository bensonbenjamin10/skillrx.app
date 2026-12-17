# Media plan: brady-av-block (chapter 245, one topic: AV block)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures placed
(open licence, CC BY), no video. This topic holds chapter 245's one active lesson (`b-avb-lesson`, complete heart block
in casualty: name the rhythm, adverse features, failed atropine, the pacing sequence, the permanent device), in the
acute section.

- `h-avb-where`: none. Level of block is a table; an anatomy schematic of node, His and bundles would help MBBS
  readers but was not drawn in this run.
- `h-avb-ecg`: two pictures. `b-avb-wenck-image`, after `b-avb-wenck`: telemetry with lengthening PR (arrows) and a
  dropped P. `b-avb-chb-image`, after `b-avb-chb`: 12-lead complete heart block with marked P waves and a narrow
  junctional escape. Why: the degrees of block are read by sight, and exams show these strips. A Mobitz II strip would
  complete the set; none of usable size and licence was found in the time cap.
- `h-avb-acute`: none. The algorithm and the lesson carry it; a pacing-pad photo would be decorative.
- `h-avb-pacing`: none. Indications are a table.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| avb-wenckebach-telemetry | https://pmc-oa-opendata.s3.amazonaws.com/PMC13040611.1/cureus-0018-00000104528-i01.jpg | Telemetry tracing of Mobitz type I (Wenckebach) AV block (Figure 1) | ECG: Cureus 2026;18(3):e104528, CC BY 4.0, via PMC | 8eb503e8a166951bdbcc379a0159d76545b8488c6d82495df89bd326053d7f1f |
| avb-complete-heart-block-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC13716154.1/cureus-0018-00000117091-i02.webp | ECG: complete AV block with a narrow junctional escape rhythm (Figure 2) | ECG: Cureus 2026;18(9):e117091, CC BY 4.0, via PMC | ba268c7d0542528e4845886beb3b6bb23a4b5943290fd1a239d58f87c7655704 |

Licences checked on the PMC open-data JSON: both `license_code` "CC BY". Sizes 750 x 258 and 1600 x 748. No names,
brands or faces (the telemetry header is cropped). Seen and rejected: PMC13809852 Fig 1 (CHB with RBBB, less clear),
PMC13551587 Fig 1 (600 px, below 640).

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 245 (pages 1880 to 1887, the whole chapter range). Own words. One topic.
- Consistent with `stemi-complications-secondary` (inferior vs anterior MI block table) and `brady-sinus-node`
  (same atropine dose and pacing language). AF cross-reference to `af-mechanisms-rhythm` in `b-avb-af-trap`.
- Tuning: 4 sections, 36 blocks, 8 questions (1, 2, 2, 3), 17 cards, one lesson of 5 steps and 6 minutes.
  Warm-up: `q-avb-mobitz`, `q-avb-pace`.

## Verify

1. AV nodal artery from the RCA in "about 80 to 90%".
2. ACC/AHA/HRS 2018: cardiac MRI or FDG-PET before pacing in suspected sarcoid under 60 (class 2a); ICD consideration.
3. ESC 2021: wait at least 5 days after MI before permanent pacing for persistent block; TAVI observation 24 to 48 h
   for complete or high-grade block (class I to pace if persistent); HV 70 ms or more in bifascicular block with
   syncope; CRT class I for HFrEF with high-grade AV block needing ventricular pacing.
4. ACC/AHA/HRS 2018 2a: CRT or His pacing when LVEF 36 to 50% and over 40% ventricular pacing expected.
5. Infusion doses: adrenaline 2 to 10 micrograms/min, dopamine 5 to 20 micrograms/kg/min (AHA 2020); isoprenaline
   left without a dose.
6. Atropine dosing (AHA 2020 1 mg to 3 mg; ERC 2021 0.5 mg to 3 mg).
7. India block: Eddleston Lancet 2000;355:967-72 (Fab in yellow oleander); Gewitz Circulation 2015;131:1806-18 (Jones);
   PM-JAY HBP 2.0 pacemaker packages exist (confirm package names). Diphtheria myocarditis mortality stated
   qualitatively.
8. Mobitz I pacing "reasonable (IIa)" when symptomatic: ACC/AHA/HRS 2018 gives class 1 for symptoms attributable to
   second-degree block of any type; check and align the table row.

## Review (reviewer agent, 17 Dec 2026)

Pictures looked at (sha256 and sizes match). `b-avb-wenck-image`: source caption says progressive PR prolongation
(blue arrows), a non-conducted P (red arrow), **followed by a junctional escape beat (blue star)**. Our caption said
the cycle restarts with a shorter PR and that the pleth shows the missing pulse; neither is shown. **Fixed** caption
and alt. `b-avb-chb-image`: P waves (arrows) at about 75 per minute, narrow QRS (stars) at about 46 per minute, no
fixed PR; source calls it AV dissociation with a junctional escape at 46 in a woman with lupus, with negative T waves
in V1 to V4. The picture reads as complete block, so the caption stands; alt changed from "inverted in V2 to V4" to
"anterior chest leads, clearest in V3 and V4" (V1 and V2 are flat on the image).

Verify list:
1. Accepted: AV nodal artery from the RCA in about 80 to 90% (right dominance).
2. Confirmed: ACC/AHA/HRS 2018 advanced imaging for suspected sarcoid in new high-grade block under 60 is 2a; "suggests"
   wording is right.
3. Confirmed: ESC 2021 pacing after MI if block persists beyond 5 days; TAVI complete or high-degree block persisting
   24 to 48 h class I; HV 70 ms or more with syncope and bifascicular block class I; CRT rather than RV pacing in HFrEF
   with high-degree AV block class I.
4. Confirmed: ACC/AHA/HRS 2018 2a for physiological LV activation (CRT or His) with LVEF 36 to 50% and over 40%
   expected ventricular pacing.
5. **Updated.** AHA 2025 algorithm: adrenaline 2 to 10 micrograms/min, dopamine 5 to 20 micrograms/kg/min. Added
   isoprenaline 5 micrograms/min (RCUK 2025 bradyarrhythmia algorithm).
6. **Updated.** Atropine: AHA 2025 1 mg to 3 mg; ERC/RCUK 2025 0.5 mg to 3 mg. Algorithm label and guideline list now
   say ERC 2025 / AHA 2025. Added to `b-avb-atropine-pearl`: UK and European 2025 guidance advises against atropine in
   high-degree block with a wide QRS.
7. Accepted: Eddleston Lancet 2000;355:967-72 (anti-digoxin Fab, yellow oleander RCT); Gewitz Circulation
   2015;131:1806-18. PM-JAY package names not verified; the block names no package, so left general.
8. Confirmed: ACC/AHA/HRS 2018 and ESC 2021 give 2a (not class 1) for first-degree or Mobitz I with symptoms
   attributable, nodal level; table row is right.

Consistency: matches `stemi-complications-secondary` (inferior nodal vs anterior infranodal block, atropine, pacing)
and `brady-sinus-node` (atropine doses now cited identically).
