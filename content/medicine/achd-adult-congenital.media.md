# Media plan: achd-adult-congenital (chapter 269, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video. This topic holds the chapter's one active lesson (`b-achd-lesson`, an adult with an undiagnosed
ASD walked from sign to closure), closing the shunts section.

- `h-achd-shunts`: no picture; the active lesson `b-achd-lesson`. The shunt signs are auscultatory and compared in a
  table; a single echo still would not teach the PVR decision, which the lesson makes the learner take.
- `h-achd-coarct`: one picture, `b-achd-coarct-image` after `b-achd-coarct-signs` (kind scan): a PA chest X-ray
  with the figure-3 indentation and rib notching arrowed. Teaches two signs the learner must recognise on a film.
- `h-achd-tof`: none. The teaching is RV volumes and QRS width, held in a table and text; a repaired-Fallot film with
  sternal wires is not specific enough to teach.
- `h-achd-eisen`: none. A candidate PA film of an Eisenmenger PDA (PMC11051131 Figure 25) was looked at and rejected:
  the enlarged trunk and pruning are too subtle at phone size without labels.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| coarctation-cxr-figure3-rib-notching | https://pmc-oa-opendata.s3.amazonaws.com/PMC12265983.1/cureus-0017-00000086128-i01.jpg | Chest radiograph of aortic coarctation: figure-3 sign and rib notching (Figure 1) | Chest X-ray: Cureus 2025;17(6):e86128, CC BY 4.0, via PMC | 69752b06cda4322a3a1a85fce1401286253d8e86bbc2ef184cb0ad1d0cd3270b |

Licence read from the S3 article JSON: `license_code` "CC BY". 750 x 627 px. No faces or brand names.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e chapter 269; `source.pages` is the whole chapter, 2008 to 2018. No block-level pages,
  figure numbers or quotations; guidelines cited by name.
- One topic for an 11-page chapter, as the task asked. Left out on purpose: transposition (atrial switch, arterial
  switch, congenitally corrected), Fontan, Ebstein (taught in `tricuspid-tr-ts-ebstein`), pulmonary stenosis (taught
  in `pulmonic-ps-pr`), and PFO closure after stroke.
- Cross-references: flutter in an ASD links to `flutter-typical-atypical-mat` in spirit (lesson step 4 names CTI
  ablation); pulmonary regurgitation after Fallot repair is also taught in `pulmonic-ps-pr` with the same RV volume
  thresholds.
- Tuning: 4 sections, 42 blocks, 10 questions (3, 2, 2, 3 per section), 16 cards (5, 4, 3, 4), 1 picture, 1 lesson
  of 4 steps, 6 minutes. Warm-up `q-achd-asd-sign`, `q-achd-eisen`, each asked again after its teaching blocks.

## Verify

1. "More than 90% of children born with heart disease reach adult life" (ESC 2020 says about 90% in high-income
   settings; not true of India, which the India block says).
2. ESC 2020 ASD closure thresholds: PVR below 3 WU close (I); 3 to 5 WU consider if Qp:Qs above 1.5; 5 WU or more
   only if PVR falls below 5 WU on PAH therapy with significant L-R shunt (fenestrated device).
3. ESC 2020 VSD: closure for LV volume overload with PVR below 3 WU; consider after IE and for cusp prolapse with
   progressive AR.
4. Coarctation repair: non-invasive arm-leg gradient above 20 mmHg with upper-limb hypertension (above 140/90),
   abnormal exercise BP or significant LVH (ESC 2020 class I); stenting preferred in adults when suitable.
5. Bicuspid valve "about half or more" in coarctation (reported 50 to 85%); rib notching "usually 3rd to 8th ribs".
6. Repaired Fallot PVR thresholds: RVESVi about 80 mL/m² or RVEDVi about 160 mL/m² (ESC 2020 IIa); RV systolic
   pressure above 60 mmHg with symptoms (I). QRS 180 ms or more as VT/SCD marker (Gatzoulis, Lancet 2000).
7. Right aortic arch in about a quarter of tetralogy.
8. Eisenmenger: venesection only for hyperviscosity symptoms with haematocrit above 65% after excluding dehydration;
   bosentan for symptomatic patients (ESC 2020 I, BREATHE-5). Home oxygen not shown to improve survival.
9. mWHO class lists (ESC 2018 pregnancy guideline): repaired simple shunts class I; unrepaired ASD/VSD and repaired
   tetralogy class II; PAH, severe systemic ventricular dysfunction, severe MS, severe symptomatic AS, severe
   re-coarctation, marked aortic dilatation class IV.
10. Offspring recurrence 3 to 5% (higher if mother); fetal echo at about 20 weeks.
11. India: about 2 lakh CHD births a year (Saxena 2018); Takayasu source (Jain S et al., Int J Cardiol 1996) to be
    confirmed by the reviewer; PM-JAY coverage stated generally.
12. Lesson step 4: late ASD closure does not reliably abolish atrial arrhythmias; a septal device makes later
    transseptal access harder (CTI ablation itself is right-sided and unaffected).

## Review (reviewer agent, 17 Dec 2026)

Picture: viewed; arrows match the source caption (PMC12265983 Fig 1: figure-3 sign white arrow, rib notching yellow arrows). Licence CC BY confirmed from S3 JSON; sha256 and 750 x 627 re-checked. Alt and caption accurate.

Fixed:
- Verify 4: the "non-invasive arm-leg gradient above 20 mmHg with hypertension, abnormal exercise BP or LVH" rule is the AHA/ACC 2018 definition of significant coarctation, not ESC 2020. Rewrote `b-achd-coarct-treat` and card `c-achd-coarct-repair`: ESC 2020 asks for invasive confirmation (peak-to-peak 20 mmHg or more) in hypertensive patients, stenting preferred; stenting considered for 50% or more narrowing even with a lower gradient.
- Verify 6: table `b-achd-tof-pvr` row 1 read as if RVSP above 60 mmHg alone was an indication; ESC 2020 class I is symptoms with RVSP above 60 and/or severe PR. Reworded; added RVSP above 80 mmHg to the "consider" row (ESC 2020 IIa).
- Verify 10: 22q11 deletion is a microdeletion, not a single-gene syndrome; reworded to autosomal dominant conditions (22q11, Holt-Oram), pearl and card.

Confirmed: 1 (ESC 2020); 2 ASD PVR <3 / 3-5 with Qp:Qs >1.5 / >=5 fenestrated after PAH therapy (ESC 2020, Rev Esp Cardiol 2021 commentary); 3 VSD; 5; 7; 8 (venesection Hct >65% with symptoms; ERA for 6MWD <450 m, ESC 2020; bosentan I-B ESC/ERS 2022 PH); 9 mWHO classes (ESC 2018); 11 Jain S et al., Int J Cardiol 1996;54 Suppl:S111 exists; 12.
