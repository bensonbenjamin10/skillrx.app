# Media plan: cirrhosis (topic 1 of 2: causes, assessment and compensated disease)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). Reviewed with the
note. 0 pictures placed; 4 planned. Per the chapter brief, no `image` or `media-slot` blocks are written: the content
head sources each picture and inserts it as its block at the place named below. No active lesson in this topic: the
chapter's one lesson, if any, belongs to `cirrhosis-complications` (a variceal bleed or a decompensated patient walked
step by step teaches better by doing than anything here).

- `h-cir-causes`: one picture.
  1. `b-cir-cirrhosis-histology-image`, after `b-cir-pathology` (before `b-cir-india`). Photomicrograph of cirrhotic
     liver with a connective-tissue stain (Masson trichrome or reticulin): regenerative nodules of hepatocytes
     ringed by blue (or black) fibrous septa, ideally beside a normal lobule at the same power. Labels: nodule,
     fibrous septum, portal tract. Open-licence histology first. Why: "diffuse fibrosis with regenerative nodules"
     is the definition, and it is understood the moment it is seen; it is also a common picture question in MBBS
     pathology.
- `h-cir-clinical`: two pictures.
  2. `b-cir-signs-image`, after `b-cir-signs`. Clinical photographs on brown skin, as a pair or a panel: a spider
     naevus (central arteriole with radiating vessels, blanching on pressure) and palmar erythema of the thenar and
     hypothenar eminences. Consent and an open licence required. Why: both are recognised by eye at the bedside, and
     on darker skin they look different from the textbook pictures most students have seen.
  3. `b-cir-ultrasound-image`, after `b-cir-imaging`. Ultrasound of a cirrhotic liver: a nodular, irregular surface
     outlined by a rim of ascites, a coarse echotexture, ideally with an enlarged caudate lobe or splenomegaly in a
     second frame. Labels: nodular surface, ascites, caudate lobe. Why: the surface nodularity is the most reliable
     ultrasound sign and is shown, not described.
- `h-cir-staging`: one picture.
  4. `b-cir-baveno-image`, after `b-cir-baveno`. Own Decode-style schematic (origin `own`): a horizontal liver
     stiffness scale in kPa with marks at 10, 15, 20 and 25. Bands: under 10 "cACLD ruled out"; 10 to 15
     "suggestive"; over 15 "highly suggestive"; a bracket at 15 or less with "platelets 150,000 or more: CSPH ruled
     out"; 25 or more "CSPH ruled in: start carvedilol". Why: the rule of five is a set of thresholds on one axis,
     which reads faster as a ruler than as a table, and each mark becomes a card.
- `h-cir-compensated`: none. Natural history, beta-blockers and HCC surveillance are decisions, taught in prose and
  questions; a timeline of compensated to decompensated stages could be drawn later if the reviewer wants one, but it
  would repeat `b-cir-stages`.

## Drafting notes (author, 14 Dec 2026)

- Source: Harrison's 21e, chapter 344 as in book.json; `source.pages` is the chapter's whole range 2624-2632. No
  block-level pages, figure numbers or quotations; written in our own words from knowledge of the chapter and the
  guidelines named in `source.guidelines`.
- Scope kept to topic 1 of the brief. Left to `cirrhosis-complications`: ascites and SAAG, diuretics, paracentesis,
  TIPS, SBP, HRS-AKI, variceal bleeding (acute care and secondary prophylaxis), hepatic encephalopathy grades and
  treatment, hyponatraemia, hepatopulmonary syndrome, portopulmonary hypertension, ACLF and the details of transplant
  referral. Topic 1 names decompensating events only to define decompensation.
- Verify for the reviewer: (1) Carvedilol dose as Baveno VII gives it (6.25 mg once daily, then twice daily; 12.5 mg a
  day). (2) "Alcohol and HBV lead in India" is from hospital series; no national registry figure is quoted. (3) HCC
  incidence "about 1 to 4% a year" is a rounded range across causes. (4) MELD 3.0 used for US allocation since 2023.
  (5) FIB-4 upper cut-off given as 2.67 (some guidance uses 3.25). (6) The "MELD about 15" referral threshold is the
  common AASLD/EASL rule.
- Tuning: within it (9 questions, at most 3 per section; 17 cards, 4 to 5 per section; 0 pictures written, 4 planned;
  no lesson). Warm-up: `q-cir-childpugh`, `q-cir-nsbb`, each re-asked after its teaching block.

## Reviewer verification (separate reviewer agent, 14 Dec 2026)

- (1) Carvedilol 6.25 mg once daily, then twice daily, 12.5 mg/day: matches Baveno VII as taught; Baveno VIII (J
  Hepatol, Aug 2026) excerpt read gives dose reduction rules (SBP <90, MAP <65, HRS-AKI) but no new dose. Kept.
- (2) "Alcohol and HBV lead in India": hospital-series wording, no figure quoted. Kept as worded.
- (3) HCC 1 to 4% a year: confirmed as a fair range; a 2023 meta-analysis summarised by ACG EBGI gives 2.4%/yr overall
  (0.7% AIH to 3.0% HCV). Kept.
- (4) MELD 3.0 for US allocation since 2023: confirmed, OPTN/UNOS effective 13 July 2023 (adds sex and albumin).
- (5) FIB-4 1.3 / 2.67: the cut-offs used by AASLD 2023 MASLD guidance and EASL-EASD-EASO 2024. Kept.
- (6) Refer at MELD about 15 or first decompensation: standard AASLD/EASL rule. Kept.
- Rule of five and recompensation checked against the Baveno VIII text (statements 1.3, 1.15, 1.16, 1.19): LSM
  thresholds unchanged. Note: Baveno VIII refines recompensation (criteria held over 6 months, Child-Pugh A); the note
  correctly attributes the 12-month rule to Baveno VII. Product decision whether to move the note to Baveno VIII.
- Fixed: q-cir-wilson distractor D (A1AT liver disease in the young is not "with lung disease"; emphysema is adult).

## Baveno VIII update (14 Dec 2026)

Moved from Baveno VII (2022) to Baveno VIII (Berzigotti A et al, Baveno VIII Faculty, J Hepatol 2026, published online
19 Aug 2026, doi 10.1016/j.jhep.2026.07.030; read from the pre-proof and the WGO and AGA summaries).

- Changed: recompensation (statement 7.4) now needs all criteria held for more than 6 consecutive months (was 12) with
  Child-Pugh A5/A6, ascites gone on imaging off diuretics, no clinical HE off HE drugs, no recurrent variceal bleed;
  6-monthly review and HCC surveillance continue (7.13, 7.14); NSBB stopped only if CSPH resolution is confirmed
  (7.18). In `b-cir-stages`, summary `p-cir-decomp`, and new card `c-cir-recomp`.
- Changed: CSPH rule-in (1.16) adds spleen stiffness over 55 kPa (100 Hz) and a 75% or higher ANTICIPATE/NICER
  probability; LSM 25 kPa limited to viral, alcohol and non-obese MASLD; grey zone reassessed at 12 months. Table
  row `r-bv-rule-in`, `b-cir-hvpg`, summary, `c-cir-csph`.
- Changed: endoscopy avoidance in NSBB-ineligible patients (1.19) adds spleen stiffness under 40 kPa; platelets
  150,000 or more. Row `r-bv-20`.
- Changed: decompensation (3.3) is clinically evident ascites and overt HE grade 2 or more. NSBB not used without CSPH
  (3.16); EVL for large varices when NSBB cannot be taken (3.19). `b-cir-nsbb`.
- Unchanged and confirmed: LSM 10/15 kPa (1.3), rule-out 15 kPa with platelets 150,000 (1.15), carvedilol preferred
  (3.15), no screening scope on an NSBB (3.18).
- Verify: no Baveno VIII carvedilol dose found in the text read. The 6.25 mg once daily, then twice daily (12.5 mg a
  day) schedule is kept as Baveno VII gave it (`b-cir-nsbb`, `q-cir-nsbb`, `c-cir-carvedilol`).
