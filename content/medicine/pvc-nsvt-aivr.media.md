# Media plan: pvc-nsvt-aivr (chapter 253, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video. This topic holds the chapter's one active lesson (`b-pvc-lesson`, a high PVC burden with a falling
LVEF, worked from Holter to ablation), closing the burden section.

- `h-pvc-recognise`: one picture, `b-pvc-image` after `b-pvc-what` (kind scan): a 12-lead ECG of ventricular
  bigeminy. Teaches what a PVC and bigeminy look like across all leads. A second candidate (PMC12462810 Figure 2,
  frequent PVCs) was looked at and not used: one ECG is enough.
- `h-pvc-burden`: no picture; the active lesson `b-pvc-lesson`. Burden is a number from a Holter report, not a sign
  to see.
- `h-pvc-nsvt`: none. A Holter run of NSVT would add little to the definition; the teaching is about the heart behind it.
- `h-pvc-aivr`: none found in the time cap. A reperfusion AIVR strip with fusion beats would teach well; left for a
  later pass.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| pvc-ventricular-bigeminy-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC10241988.1/cureus-0015-00000038650-i02.jpg | 12-lead electrocardiogram showing ventricular bigeminy (Figure 2) | ECG: Cureus 2023;15(5):e38650, CC BY 4.0, via PMC | 794de28639ac3659fb9d4a73ca60796b4ea8ed16cf3f68a3041ee0782291380a |

Licence read from the S3 article JSON: `license_code` "CC BY". 750 x 348 px (long side 750). No faces or brand names.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e chapter 253; `source.pages` is the whole chapter, 1915 to 1918.
- Cross-references: sustained VT and the wide-complex approach in `vt-sustained`; short-coupled PVCs triggering
  VF in `vt-polymorphic-vf`; reperfusion and lysis in `stemi`.
- Tuning: 4 sections, 30 blocks, 6 questions (2, 2, 1, 1), 13 cards (4, 4, 3, 2), 1 picture, 1 lesson of 4 steps,
  6 minutes. Warm-up `q-pvc-origin`, `q-pvc-aivr`.

## Verify

1. PVC burden thresholds: concern from about 10%, higher risk above about 20% (ESC 2022 suspects PVC-CMP with burden
   of at least 10% and unexplained LV dysfunction). PVC QRS width about 150 ms as risk marker.
2. ESC 2022: catheter ablation first-line for symptomatic idiopathic RVOT and fascicular PVCs (class I); ablation for
   PVC-induced cardiomyopathy; amiodarone as alternative.
3. CRT: biventricular pacing target about 98%.
4. Short-coupled PVC under about 300 ms triggering idiopathic VF.
5. NSVT after MI with LVEF 40% or less: EP study, ICD if inducible (MADIT/MUSTT basis; ESC 2022 strength of
   recommendation to check).
6. AIVR rate 50 to 110 (sources vary: 40 to 120); AIVR as a reperfusion marker (specific but not sensitive).
7. India block sources: CREATE (Xavier, Lancet 2008), Tamil Nadu STEMI programme (Alexander, JAMA Cardiol 2017);
   streptokinase and tenecteplase use stated generally.

## Review (reviewer agent, 17 Dec 2026)

Picture: viewed; ventricular bigeminy in all leads, matches PMC10241988 Fig 2 caption (which also mentions LVH and RA enlargement, not claimed here). CC BY confirmed; sha256 and 750 x 348 re-checked.

No errors found. Confirmed: 1 (ESC 2022: suspect PVC-CMP with burden at least 10% and unexplained LV dysfunction; CMR advised); 2 (ESC 2022: ablation first-line for symptomatic RVOT/fascicular PVCs and for PVC-CMP; amiodarone alternative); 3; 4; 5 (wording "may lead to" kept deliberately soft; ESC 2022 IIa for PVS in CAD, LVEF 40% or less, NSVT); 6 (rate ranges vary by source; "about 50 to 110" kept); 7 (CREATE Lancet 2008; Alexander, JAMA Cardiol 2017). Consistent with `vt-sustained` (wide-complex approach, ICD rules) and the ESC 2023 ACS 60 to 90 minute ST-resolution check.
