# Media plan: aortic regurgitation (Harrison's 21e ch. 262, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures,
no video, one active lesson (the chapter's only lesson; ch. 262 has one topic).

- `h-ar-causes`: none. The causes table carries it; a picture of a bicuspid valve already sits in `as-diagnosis`, and a
  Marfan habitus photo would show a face.
- `h-ar-acute-chronic`: none. The chronic-versus-acute table teaches the contrast; the endocarditis picture in the echo
  section links back to acute AR.
- `h-ar-signs`: none. The peripheral signs are movements (head bobbing, nail-bed pulsation) that a still picture
  does not show; a short video is an option later.
- `h-ar-echo`: picture `b-ar-reversal-image` after `b-ar-grading`: **colour jet and holodiastolic flow reversal in the
  descending aorta** (TTE, PLAX and suprasternal CW Doppler). Picture `b-ar-ie-image` after `b-ar-echo-trap`:
  **eccentric AR jet with an aortic valve vegetation** on TEE (endocarditis, acute AR, eccentric jet under-graded).
- `h-ar-treatment`: none as picture; the active lesson `b-ar-lesson` (sort leaflet vs root, when to operate, aorta at
  45 mm). A run of decisions on one patient teaches the thresholds better than a picture.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| ar-holodiastolic-reversal-tte | https://pmc-oa-opendata.s3.amazonaws.com/PMC13839227.1/cureus-0018-00000119140-i05.webp | Severe aortic regurgitation: colour jet and holodiastolic flow reversal in the descending aorta (Figure 5) | Echo: Cureus 2026;18(11):e119140, CC BY 4.0, via PMC | 3d8c76231f36aec30d7567c4332a5cc794e2bca18deebc3bcca0889845e7fe72 |
| ar-eccentric-jet-vegetation-tee | https://pmc-oa-opendata.s3.amazonaws.com/PMC13817269.1/CCR3-14-e74048-g001.webp | Eccentric aortic regurgitation jet and aortic valve vegetation on transoesophageal echocardiography (Figure 1) | Echo: Clin Case Rep 2026;14(12):e74048, CC BY 4.0, via PMC | 7846d195b691876812e5822e57731501760a569dc119455c4b434d7d42104506 |

Licences read from each article's PMC open-data JSON: `license_code` "CC BY" for both. Sizes 1600x1076 and 1064x534.
No faces or brand names (the TEE frame shows the probe's model code "X7-2t" in small print only; reviewer to judge).
Neither file is used by another note (sha256 grep, 15 Dec 2026). Rejected: PMC13575784 Fig 1 (Takayasu AR, flow
reversal; 600x595, below 640 px).

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 262; `source.pages` is the chapter's whole range 1986-1990. No block-level pages,
  figure numbers or quotations. AS detail stays in `as-diagnosis` / `as-treatment`; endocarditis in
  `infective-endocarditis`.
- Tuning: 1 topic (5 pages), 5 sections, 44 blocks, 10 questions (2 per section), 20 cards (3-5 per section),
  1 active lesson, 2 pictures.

## Verify

1. ESC/EACTS 2025 AR: symptoms I B; asymptomatic LVEF 50% or less, LVESD above 50 mm or LVESDi above 25 mm/m² I B;
   LVESDi above 22 mm/m², LVESVi above 45 mL/m² or LVEF 55% or less at low risk IIb (Rev Esp Cardiol 2026 summary
   gives level B in text and C in its table); repair in selected patients IIa B; TAVI unfit for surgery IIb B.
   Confirmed from Rev Esp Cardiol 2026;79:295-9 summary; check against the full text.
2. ACC/AHA 2020 AR: LVEF 55% or less class 1; LVESD above 50 mm or LVESDi above 25 mm/m² 2a; serial fall in EF to
   55-60% or LVEDD above 65 mm 2b at low risk; moderate AR at other cardiac surgery 2a; TAVI for isolated AR in
   surgical candidates 3: harm. Stage table (C1/C2 cut-offs) and echo intervals.
3. Severe AR echo cut-offs (ASE 2017): jet width 65% LVOT, VC above 0.6 cm, PHT below 200 ms, RVol 60 mL, RF 50%,
   EROA 0.30 cm²; mild: below 25%, below 0.3 cm, above 500 ms, below 30 mL, below 30%, below 0.10 cm².
4. Aorta thresholds: concomitant ascending replacement at 45 mm or more at valve surgery (both); stand-alone 55 mm;
   Marfan 50 mm (lower with risk factors); bicuspid with risk factors earlier (ESC 2024 aortic guideline values).
5. Hill sign: popliteal-brachial gap above 60 mmHg = severe AR (some texts say 40-60 moderate); normal gap up to
   about 20 mmHg.
6. Acute AR: beta-blockers in dissection "with care" wording; IABP contraindicated (standard).
7. India block: Manjunath 2014 (rheumatic commonest cause of valve disease; AR-specific figures not quoted); claim that
   rheumatic AR almost always accompanies mitral disease; Takayasu source is generic ("Indian Rheumatology
   Association ... case series") and should be replaced with a specific Indian series (e.g. AIIMS or CMC Vellore).
8. Vasodilators do not delay surgery in normotensive asymptomatic AR (Evangelista NEJM 2005); ACC/AHA 2020 class 1 for
   treating hypertension with dihydropyridine CCB, ACEi or ARB.

## Reviewer checks (15 Dec 2026, separate agent)

- ESC/EACTS 2025 AR (item 1): confirmed from the Rev Esp Cardiol 2026 summary (class I B symptoms, LVEF ≤50%,
  LVESD >50 mm, LVESDi >25; IIb at LVESDi >22, LVESVi >45, LVEF ≤55%; repair IIa B; TAVI IIb B if ineligible for
  surgery). Full text not reached.
- ACC/AHA 2020 (item 2): C1/C2 and class 1 LVEF ≤55%, 2a LVESD >50 / LVESDi >25 confirmed (ACC "Ten points").
  The "3: Harm" class for TAVI in isolated AR could not be confirmed; the table cell now states no class.
- ASE 2017 cut-offs (item 3) match the standard table.
- Takayasu source (item 7) replaced with Goel R, Danda D et al., Semin Arthritis Rheum 2018 (251 patients, CMC
  Vellore) and Subramanyan R et al., Circulation 1989;80:429-37 (Trivandrum natural history).
- TEE picture: the frame shows "X7-2t" (transducer model), "Adult Echo" preset and probe/patient temperatures only.
  No hospital name, patient name, ID or date, and no maker's name. Acceptable. Captions checked against both
  articles (vegetation on the non-coronary cusp; SSN CW Doppler with holodiastolic reversal).
- Consistent with ms-diagnosis, ms-management and mr-mitral-regurgitation (Austin Flint, BPG, durations).
