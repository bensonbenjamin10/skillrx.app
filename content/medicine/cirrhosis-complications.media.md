# Media plan: complications of cirrhosis (topic 2 of 2)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 4 pictures
wanted, no video, and the chapter's one active lesson (`b-cc-bleed-lesson`, the first 72 hours of a variceal bleed:
sort the first-hour actions, time the endoscopy, score Child-Pugh, decide on pre-emptive TIPS). No image or media-slot
blocks are written: the content head sources and inserts them after the blocks named.

- `h-cc-ascites`: picture after `b-cc-tap`. **Diagnostic paracentesis site**, labelled: left lower quadrant, two
  fingerbreadths medial and cephalad to the anterior superior iliac spine, lateral to the rectus sheath (inferior
  epigastric vessels marked), with the bottles to fill (cell count, albumin and protein, blood culture bottles at the
  bedside). Teaches where to put the needle and what to send; the labels become recall cards. A simulated teaching
  image is fine (ADR-0010).
- `h-cc-kidney`: none. The HRS-AKI criteria are a checklist and the treatment is text; a kidney ultrasound would be
  normal by definition and so decorative.
- `h-cc-varices`: picture after `b-cc-varices`. **Endoscopic view of large oesophageal varices with red wale signs**,
  beside a **banded varix** after ligation, labelled. Shows what "high-risk varices" and EVL look like to a learner
  who has not stood in an endoscopy room. Open-licence endoscopy image.
  Picture after `b-cc-varices` as well (optional, second in this section): **schematic of the portosystemic
  collaterals** (gastro-oesophageal, umbilical/caput medusae, rectal, retroperitoneal) with portal pressure arrows
  and where a TIPS sits between the hepatic and portal veins. Teaches why varices form and what a TIPS does. Our own
  Decode-style schematic.
- `h-cc-he`: picture after `b-cc-he-grades`. **Asterixis**: outstretched dorsiflexed hands with the irregular
  flapping lapse, labelled "grade 2 and above". A still with arrows, or a short loop if a video slot is later
  allowed. Simulated teaching image.
- `h-cc-beyond`: none. HPS and PoPH read well as a comparison table; a bubble echo still would need a video to teach
  the beat count, and the video budget is not worth spending here.

## Drafting notes (author, 14 Dec 2026)

- Source: Harrison's 21e, chapter 344; `source.pages` is the chapter's whole range 2624-2632. No block-level pages,
  figure numbers or quotations. Written from knowledge of the chapter and the named guidelines; no book PDF.
- Scope kept to topic 2: causes, scoring systems, non-invasive tests, compensated disease, NSBB to prevent
  decompensation and HCC surveillance are topic 1 (`cirrhosis`). Child-Pugh is scored only inside the lesson, and
  Baveno VII screening and primary prophylaxis are named in one paragraph because they frame the bleed.
- Verify before sign-off: (1) terlipressin dosing (1 mg every 4 to 6 h or 2 mg/day infusion, up to 12 mg/day; avoid
  with SpO2 below 90% or creatinine 5 mg/dL or more) against EASL 2018 and the US label; (2) PoPH transplant
  thresholds (mean PAP 35 high risk, 50 contraindication) are the commonly taught figures, not quoted from a 2021+
  guideline; (3) hyponatraemia correction "4 to 6, at most 8 mmol/L a day" against AASLD 2021; (4) SBP recurrence
  "about 70% at a year" and secondary variceal rebleeding "about 60% within a year" are classic figures; (5) the
  India block's sources (AARC 2019, INASL) are named generally, not to a specific statement.
- Tuning: 11 questions (at most 3 per section), 21 cards (3-5 per section), 1 active lesson (4 steps, 5 minutes),
  3-4 pictures planned.

## Reviewer verification (separate reviewer agent, 14 Dec 2026)

- (1) Terlipressin: EASL 2018 regimen (1 mg every 4-6 h or 2 mg/day infusion, up to 12 mg/day) kept. US label
  (Terlivaz, DailyMed) differs (0.85 mg every 6 h, up to 1.7 mg) and confirms: do not start with SpO2 <90%,
  creatinine >5 mg/dL unlikely to benefit, avoid in ACLF grade 3 and fluid overload. Added the last two exclusions.
- (2) PoPH 35 / 50 mmHg: consistent with ILTS 2016 transplant guidance (mPAP >=50 contraindication; 35-50 needs
  treatment to <35). Kept; not re-fetched.
- (3) Hyponatraemia 4-6, at most 8 mmol/L a day for high-risk (cirrhosis): confirmed (AASLD Liver Fellow Network core
  series). Kept.
- (4) SBP recurrence ~70%/yr and rebleeding ~60%/yr: classic figures (Gines 1990; AASLD). Kept.
- (5) India sources: named generally, unchanged.
- FIXED, transfusion target: Baveno VII and Baveno VIII (statement 5.4) give a restrictive target of 7 to 8 g/dL, not
  7 to 9 (7-9 was the Villanueva trial range). Changed in the bundle, lesson step, fallback and card.
- FIXED, HRS-AKI: the 2024 ADQI-ICA consensus (Nadim et al, J Hepatol 2024) dropped the mandatory 48 h of albumin
  1 g/kg, assesses response within 24 h of adequate volume, adds a urine output criterion (<=0.5 mL/kg/h for 6 h),
  uses a 7-day baseline and allows HRS-AKI on CKD. Updated b-cc-aki, b-cc-hrs-criteria, b-cc-hrs-pearl, the summary,
  two cards, q-cc-hrs cue and reference, and source.guidelines. The q-cc-hrs vignette still fits both definitions.
- FIXED: garbled last sentence of b-cc-sbp-trap.
- pTIPS criteria, endoscopy within 12 h, LSM <20 / platelets >150 to skip EGD: confirmed against Baveno VIII text.
