# Media plan: cmp-hcm-restrictive (topic 2 of 3: Harrison's 21e ch. 259, cardiomyopathy and myocarditis)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1).
2 pictures placed (one reused), no video. This topic holds the chapter's one active lesson (`b-cmph-lesson`, four
steps, 5 minutes, after the treatment algorithm): murmur manoeuvres, first drug, adding mavacamten, holding it.

- `h-cmph-hcm`: one picture. `b-cmph-apical-ecg-image` after `b-cmph-ecg-echo`: 12-lead ECG of apical HCM with deep
  T inversion V4 to V6 (PMC12409759 Fig 1, Cureus 2025, CC BY; library id `hcm-apical-ecg-deep-t`; 750 x 450 px).
  Wanted later: parasternal long-axis echo or M-mode showing SAM.
- `h-cmph-scd`: none. Risk markers are a table.
- `h-cmph-treat`: none; the algorithm and the active lesson carry it.
- `h-cmph-rcm`: one picture, reused. `b-cmph-strain-image` after `b-cmph-amyloid`: strain bull's-eye with relative
  apical sparing, the same file as `hf-diagnosis` (`b-hfd-strain-image`, library id `hf-amyloid-apical-sparing`);
  source title and credit copied exactly from that block (BRIEF, reused pictures). Not a new import.
  Seen and not used: an EMF cardiac MRI (PMC13746752 Fig 3) shows apical thrombi more than the fibrosis, and the
  case is only "suspected" EMF. Wanted later: echo of apical obliteration in EMF; a DPD/PYP scan grade 3.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| hcm-apical-ecg-deep-t | https://pmc-oa-opendata.s3.amazonaws.com/PMC12409759.1/cureus-0017-00000089362-i01.jpg | 12-lead ECG of apical hypertrophic cardiomyopathy with deep precordial T-wave inversion (Figure 1) | ECG: Cureus 2025;17(8):e89362, CC BY 4.0, via PMC | b90aafe3d53e116eafac74c63e8ee2e6cf5aefbf17a59a27314acf93ea7f27cf |

(The strain map is already in the library as `hf-amyloid-apical-sparing`, sha256
99732b10588b2784419e1ee0fd170c467a74c0f9b124df03b1f191ab81440544.)

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 259, `source.pages` the whole chapter 1954 to 1972. No block-level pages or figures.
- Scope: HCM (definition, LVOTO, manoeuvres, ECG and imaging, phenocopies, athlete's heart, SCD and ICD, AF, sport,
  drugs, mavacamten, septal reduction), restrictive physiology vs constriction (points to `peri-effusion-constriction`),
  amyloid, Fabry, iron, sarcoid, Loeffler, EMF.
- Verify:
  1. HCM prevalence 1 in 500; about two thirds obstructive at rest or provoked; gradients 30 and 50 mmHg.
  2. Manoeuvre table: AS murmur with handgrip "softer or unchanged".
  3. ESC HCM Risk-SCD bands (6% or more IIa; 4 to 6% IIb; below 4% generally not) and ESC 2023 modifiers (LGE,
     EF below 50%, apical aneurysm). ACC/AHA 2024 major markers list (family SCD, syncope, MWT 30 mm, EF below 50%,
     apical aneurysm; LGE 15% and NSVT as modifiers) and "one or more makes ICD reasonable".
  4. ACC/AHA 2024 position on vigorous and competitive sport.
  5. Mavacamten: ESC 2023 class (IIa) and ACC/AHA 2024 class 1 as add-on; start at LVEF 55% or more, hold below 50%;
     CYP2C19/CYP3A4 interactions; aficamten SEQUOIA-HCM (and whether to name MAPLE-HCM or its approval status).
  6. Septal reduction criteria (gradient 50 mmHg, NYHA III to IV or exertional syncope) and heart block more common
     after alcohol septal ablation.
  7. Restriction vs constriction table rows (respiratory variation "more than 25%").
  8. ATTR facts: wild-type usually over 70; V122I and V30M; low voltage "in only a minority of ATTR"; Gillmore 2016
     non-biopsy rule; ATTR-ACT benefit most in NYHA I to II; acoramidis (ATTRibute-CM) and vutrisiran (HELIOS-B).
  9. Infiltrative table: Fabry low native T1; T2* below 20 ms and below 10 ms; Loeffler eosinophils above 1.5 x 10^9/L;
     imatinib for FIP1L1-PDGFRA.
  10. India block: Kerala EMF hypotheses (cassava; magnesium and cerium, Valiathan and Kartha 1990, check the
      citation); falling incidence; heart failure from iron as the leading cause of death in thalassaemia major;
      MoHFW 2016 haemoglobinopathy guideline title; deferiprone made in India; tafamidis cost and access in India.
- Tuning: 4 sections, 42 blocks, 9 questions (2, 2, 2, 3), 18 cards (5, 3, 5, 5), 2 pictures, 1 lesson.
  Warm-up `q-cmph-murmur`, `q-cmph-amyloid-dx`. Aliases avoid the printed chapter title.

## Review (reviewer agent, 15 Dec 2026)

- Fixed: mavacamten wording now matches ESC 2023 (IIa added to beta-blocker or verapamil/diltiazem; IIb alone when
  those cannot be used). ACC/AHA 2024 class 1 add-on confirmed.
- Fixed: algorithm "No" branch now "below 50 mmHg even on provocation" (left a gap at 30 to 49 mmHg before).
- Fixed: athlete wording ("African or Afro-Caribbean descent").
- Confirmed: items 1, 2, 3 (Risk-SCD bands; ACC/AHA 2024 major markers; LGE 15% and NSVT as modifiers), 5, 6, 7, 8
  (Gillmore 2016 rule; ATTR-ACT; acoramidis ATTRibute-CM; vutrisiran HELIOS-B), 9, 10 (Valiathan and Kartha,
  Int J Cardiol 1990, magnesium and cerium).
- Note: AHA lists a 2026 AHA/ACC HCM guideline that replaces the 2024 one with recommendations unchanged and the
  myosin inhibitor class added to the take-home messages (professional.heart.org). Citation left as 2024; the content
  head may want to update it. Aficamten approval status not stated in the text.
