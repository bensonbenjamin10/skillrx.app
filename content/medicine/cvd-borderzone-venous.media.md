# Media plan: Cerebrovascular disease, vessel map, border zones and CVT (topic 1 of 1, Harrison's 21e ch. 426, pages 3324-3334)

Wave 3 light note. 1 picture (picture pass, 18 Dec 2026), no video, no active lesson. The existing stroke notes already carry the territory
syndromes, FAST/BE FAST and the acute imaging pathway with two scans; this note covers only what they do not.

- `h-cvd-map`: none, why: a circle of Willis diagram would be a redrawn schematic; the territory tables in
  "Ischaemic stroke: recognise it, place it, image it" carry the anatomy.
- `h-cvd-border`: `b-cvd-border-image` after `b-cvd-border` (picture pass, 18 Dec 2026): FLAIR maps of the cortical
  (blue) and internal (red) border zones above matching DWI infarcts. Teaches where border-zone infarcts sit and the
  internal chain beside the ventricle.
- `h-cvd-cvt`: none. One open CT venogram/MRI figure was checked (PMC6948327, CC BY, 672 x 669): at reader size
  the empty delta sign is not visible, so it was rejected as not teaching.
- `h-cvd-vessels`: none. The table is the teaching object.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| watershed-territories-flair-dwi | https://pmc-oa-opendata.s3.amazonaws.com/PMC4182714.1/pone.0108712.g001.jpg | Cortical and internal watershed territories on FLAIR with matching DWI infarcts (Figure 1) | MRI: PLoS One 2014;9(10):e108712, CC BY 4.0, via PMC | b8e79f422e0a073db2ca8859177a907b903006128a1d7ac9c31e7916f9f38ec2 |

Licence from the PMC S3 .json and XML: CC BY 4.0. Size 699 x 594. LOOKED at it: no face, no brand name, no identifier. Not used by another note (sha256 grep). Rejected: PMC11698582 Fig 3 (CC BY-NC-ND; scattered emboli-like dots teach less), PMC10666885 (372 px).

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 426. Original writing.
- Overlap check: grepped the stroke notes (stroke-recognition, stroke-acute-treatment, stroke-secondary-prevention,
  ich-intracerebral-haemorrhage, sah-aneurysmal). Not covered there, so covered here: stroke kinds and shares,
  collaterals and the circle of Willis, border-zone infarcts, anterior choroidal, Percheron, Heubner, subclavian
  steal, CRAO as stroke, cerebral venous thrombosis, the vessel-imaging choice after the first hour.
- Cross-references by exact title: "Ischaemic stroke: recognise it, place it, image it"; "After a TIA or ischaemic
  stroke: find the cause, prevent the next"; "The comatose patient: examine the brainstem, find the cause, protect
  the brain"; "Thrombosis and thrombophilia: why clots form and when to test".
- Tuning: 4 sections, 23 blocks, 4 questions (0, 2, 2, 0), 12 cards (2, 5, 4, 1), 0 pictures, 0 lessons.
  Warm-up: `q-cvd-border`, `q-cvd-cvt-dx`.

## Verify

1. Stroke shares worldwide: ischaemic about 80%, ICH 12-15%, SAH about 5%, CVT about 0.5-1%. ICH share in India
   about a fifth to a third (Jones 2022 systematic review).
2. Circle of Willis complete in under half of people; fetal PCA frequency.
3. Internal border-zone infarcts associated with severe ipsilateral carotid stenosis.
4. Percheron, anterior choroidal and Heubner syndromes as stated; subclavian steal arm BP difference above 15-20 mmHg.
5. CRAO: AHA scientific statement Mac Grory et al., Stroke 2021 (same-day stroke pathway).
6. CVT: headache about 90%, seizures about 40%; CT normal in about a quarter or more; D-dimer may be normal.
7. CVT treatment: LMWH despite haemorrhage (ESO 2017, AHA 2024); RE-SPECT CVT (dabigatran vs warfarin, 2019);
   ACTION-CVT supports DOACs; TO-ACT (2020) thrombectomy no benefit; about 80% independent at follow-up; avoid
   oestrogen contraception; LMWH prophylaxis in later pregnancy.
8. India block sources: Jones SP et al. Int J Stroke 2022;17(2):132-140; India State-Level Disease Burden Initiative
   Lancet Glob Health 2021;9(8):e1129-e1144; Narayan D et al. Neurol India 2012;60(2):154-159 (Nizam's registry, 428
   patients). "ICMR hospital and population stroke registries" and NP-NCD stroke wording to confirm.

## Review (reviewer agent, 17 Dec 2026)

1 FIXED: "ischaemic about four in five worldwide" was wrong for global data. GBD 2021 (Lancet Neurol 2024): ischaemic
65.3%, ICH 28.8%, SAH 5.8% of incident strokes; the 80/12-15/5 split is Western series. Text, card c-cvd-kinds and
summary p1 now give both. India: Jones SP Int J Stroke 2022;17(2):132-140 reports ICH 11-35% across Indian studies,
so "a fifth to a third in Indian series" kept.
2-4 standard anatomy, kept (circle complete in under half; subclavian steal BP gap as stated). 5 Mac Grory, Stroke
2021 confirmed. 6-7 AHA 2024 (Saposnik): headache ~90%, seizures 20-40%, CT sensitivity 0.79, haemorrhage not a
contraindication, OAC 3-12 months or indefinite, RE-SPECT CVT no recurrence in either arm, ACTION-CVT (845 patients)
same recurrence and less major haemorrhage on DOACs, DOACs not for pregnancy, breastfeeding or APS, TO-ACT no benefit,
80-90% mRS 0-2, LMWH prophylaxis in future pregnancy and post partum. FIXED: added the ACTION-CVT finding and the
DOAC exclusions (breastfeeding matters for a puerperal patient). ESO 2017 agrees on heparin despite haemorrhage.
8 Narayan D, Kaul S et al. Neurol India 2012;60:154-9 confirmed (428 patients, Nizam's Institute Venous Stroke
Registry). Lancet Glob Health 2021;9(8):e1129-e1144 confirmed. ICMR stroke registry and NP-NCD wording general, kept.
Consistent with thrombosis-thrombophilia (CVT: anticoagulate despite bleed) and stroke-recognition (ICH share in India).
No pictures; builder's rejected CVT figure not re-reviewed.
