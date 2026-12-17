# Media plan: vt-polymorphic-vf (chapter 255, topic 1 of 1: polymorphic VT, torsades and VF)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed (open licence, CC BY; one reused from arrest-scd-causes), no video. This topic holds the chapter's one active
lesson (`b-vtp-lesson`, torsades on the medical ward: sort the drug chart, magnesium first, order the next steps,
look for congenital long QT), in the torsades section.

- `h-vtp-what`: one picture, reused. `b-vtp-tdp-image`, after `b-vtp-tdp`: a monitor strip of ectopics then
  torsades. Same file as `b-scd-tdp-image` in arrest-scd-causes (sha256 6e2e406a...); title and credit copied exactly
  from that block. Why: the twisting shape is recognised on sight.
- `h-vtp-tdp`: the active lesson. No picture: drug lists are a table.
- `h-vtp-inherited`: one picture. `b-vtp-brugada-image`, after `b-vtp-brugada`: a 12-lead with a type 1 (coved)
  Brugada pattern in V1 and V2. Why: the coved shape against a STEMI or RBBB is a visual call. A long-QT ECG would also
  teach; none clean enough found in the time cap.
- `h-vtp-vf`: none. VF strips are in arrest-scd-causes and the ALS algorithm in arrest-resuscitation; repeating them
  adds nothing.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| brugada-type1-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC13597884.1/fcvm-13-1902265-g002.webp | ECG with coved ST elevation and T-wave inversion in V1 and V2, type 1 Brugada pattern (Figure 2) | ECG: Front Cardiovasc Med 2026;13:1902265, CC BY 4.0, via PMC | 71a86987eb8760bed7394b6ca9818c02e9a1eca5857eb5fec3fd5b6f30b1884e |
| torsades-monitor-strip (already in the library) | (as imported for arrest-scd-causes) | Monitor ECG showing ventricular ectopics and sudden-onset torsades de pointes (Figure 2) | ECG: Front Med (Lausanne) 2026;13:2021656, CC BY 4.0, via PMC | 6e2e406aab62969924e35689e4726a532ebb0a2f832fa90a96c26f0443b7f7c8 |

Licence checked on the PMC open-data JSON: `license_code` "CC BY". Size 1599 x 892. No names, brands or faces.
Rejected: PMC13685633 Figure 1 (type 1 Brugada; the printout shows a device brand name).

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 255 (pages 1923 to 1926, the whole chapter range). Own words; no block-level pages,
  figures or quotations. Guidelines: ESC 2022 VA/SCD; ERC 2025 ALS; AHA 2025 CPR/ECC; AHA/ACCF 2010 torsades
  statement; NTEP PMDT 2021.
- One topic for a 4-page chapter. Monomorphic VT, the Brugada criteria for wide-complex tachycardia and ICD
  indications are in `vt-sustained`; the arrest algorithm in arrest-resuscitation. Electrical storm (Harrison's ch.
  256) is included here briefly because the brief asked for it. Cross-refers lytes-potassium.
- Tuning: 4 sections, 33 blocks, 10 questions (2, 2, 3, 3), 18 cards (4, 5, 5, 4), one lesson of 4 steps, 6 minutes.
  Warm-up: `q-vtp-mg`, `q-vtp-lqt1`.

## Verify

1. ERC 2025 ALS: adrenaline 1 mg and amiodarone 300 mg after the 3rd shock, amiodarone 150 mg after the 5th,
   lidocaine 100 mg as the alternative; anterior-posterior pad change for refractory VF.
2. ESC 2022 LQTS diagnosis (QTc 480 ms or more, or score over 3) and ICD/LCSD classes as worded.
3. ESC 2022 Brugada: ICD for arrest (I); "should be considered" for arrhythmic syncope with spontaneous type 1 (IIa).
4. ESC 2022 storm definition: 3 or more sustained VA within 24 hours (separated by at least 5 minutes?).
5. Torsades pacing rate "about 90 to 110"; magnesium 2 g.
6. India block: PMDT 2021 ECG/QTc monitoring and the 500 ms action point; organophosphate torsades stated
   qualitatively; PvPI cited as a general source (no specific alert claimed).
7. SCN5A in "about a fifth" of Brugada; Brugada drug challenge agents.

## Review (reviewer agent, 17 Dec 2026)

Confirmed:
1. ERC 2025 ALS (RC UK 2025 text): adrenaline 1 mg and amiodarone 300 mg after the 3rd shock, amiodarone 150 mg after the 5th, lidocaine 100 mg alternative; antero-posterior pad change for refractory VF: correct. Matches arrest-resuscitation.
2. ESC 2022 LQTS: QTc 480 ms or more on repeated ECGs, or score over 3, or pathogenic variant (I); ICD after arrest (I), considered for syncope/VT on beta-blockers; LCSD: correct.
3. ESC 2022 Brugada: ICD after arrest (I); should be considered for arrhythmic syncope (IIa): correct.
4. ESC 2022 storm: 3 or more sustained VA in 24 h, at least 5 min apart, each needing intervention. Fixed the block and card (had included "or appropriate ICD shocks" as a separate criterion and lacked the 5-minute gap).
5. Magnesium 2 g (8 mmol) IV over 10 min (RC UK/ERC 2025 tachyarrhythmia algorithm; MSD gives 1 to 2 min). Changed "over a few minutes" to "over about 10 minutes (faster if runs are continuous)"; matches lytes-potassium (2 g over 10 to 15 min). Pacing rate "90 to 110" not verifiable in a guideline (AHA 2010 says higher rates); changed to "fast enough to abolish pauses, often around 100", consistent with the lesson.
6. India block: NTEP PMDT 2021 ECG/QTc monitoring and 500 ms action point; OP torsades qualitative; PvPI general: kept.
7. SCN5A about 20% of Brugada; ajmaline, flecainide, procainamide challenges: correct.
Fixed: Brugada diagnosis read as if a drug-induced type 1 alone were diagnostic; ESC 2022 needs a spontaneous type 1, or an induced/fever type 1 backed by arrest, arrhythmic syncope or family history. Reworded.
Short QT "360 ms or less with events" fits ESC 2022 (IIa) and arrest-scd-causes' "about 320 ms or less" (I): consistent.
Pictures checked by eye: Brugada figure shows coved ST elevation into negative T in V1-V2 (source caption agrees); torsades strip shows ectopics then twisting broad run; title, credit, dimensions identical to arrest-scd-causes.
