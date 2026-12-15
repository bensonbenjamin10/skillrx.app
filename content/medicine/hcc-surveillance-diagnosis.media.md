# Media plan: hcc-surveillance-diagnosis (topic 1 of 3, ch. 82 Tumors of the Liver and Biliary Tree)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, no active lesson (chapter 82's lesson is in `hcc-bclc-treatment`).

- `h-hccs-risk`: none. Causes are a table; nothing visual to teach.
- `h-hccs-surv`: none. Ultrasound of a small nodule in a coarse liver is hard to read without the clip; the US LI-RADS
  table teaches the decision.
- `h-hccs-dx`: one picture.
  1. `b-hccs-washout-image`, after `b-hccs-features`: gadoxetate MRI of two HCCs, both with arterial phase
     hyperenhancement, only one with portal phase washout. Teaches the APHE-plus-washout pattern behind LR-5 by
     contrast with a lesion that lacks washout.
- `h-hccs-clinical`: none. Symptoms and fibrolamellar clues read as text.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| hcc-mri-aphe-washout | https://pmc-oa-opendata.s3.amazonaws.com/PMC12523583.1/cancers-17-03195-g004.jpg | Gadoxetate MRI: arterial hyperenhancement with and without portal phase washout in two HCCs (Figure 4) | MRI: Cancers (Basel) 2025;17(19):3195, CC BY 4.0, via PMC | 893c30f4aea49a8113309dceb1f19e3e5dfdb1d588b2dcd2814f7572af9cb039 |

Checked: licence_code "CC BY" in the S3 JSON; 793 x 560 px; looked at by eye; no brand name or face. The source
caption: (a, b) APHE without portal phase washout, well to moderately differentiated HCC; (c, d) APHE with washout,
poorly differentiated HCC. The sha256 is not used by any other note.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 82 (pages 643 to 656, the whole chapter range). No block-level pages, figure numbers
  or quotations. Written from knowledge of the chapter and the named guidelines; no book PDF.
- Scope: causes, India, prevention, surveillance (who, how, AFP, US LI-RADS), CT/MRI LI-RADS, biopsy, tumour thrombus,
  presentation, fibrolamellar. Staging and treatment are topic 2; cholangiocarcinoma and other masses topic 3.
  Consistent with `cirrhosis` (`b-cir-hcc`, `b-cir-india-hcc`): six-monthly ultrasound with or without AFP; this note
  follows AASLD 2023 wording "ultrasound with AFP".
- Tuning: 7 questions (at most 3 per section), 16 cards, no lesson, 1 picture.

## Verify

1. AASLD 2023 (Singal et al, Hepatology 2023): ultrasound plus AFP every 6 months; Child C only if transplant listed;
   abbreviated MRI or CT when US visualisation score is C; AFP threshold 20 ng/mL.
2. HBV non-cirrhotic surveillance groups (Asian men >40, women >50, African origin, family history, HDV): AASLD 2018
   HBV guidance; check whether AASLD 2023 changed them (it leans on PAGE-B in treated patients).
3. LI-RADS v2018 LR-5 rule for 10-19 mm (APHE plus washout or threshold growth; capsule alone gives LR-4) and the
   LR-M, LR-TIV definitions; check whether a newer CT/MRI LI-RADS version has been released.
4. US LI-RADS: US-2 repeat at 3-6 months; US-3 at 10 mm or new venous thrombus.
5. "80 to 90% arise in cirrhosis" and male:female 2-3:1 are rounded teaching figures.
6. EASL HCC guideline year (2025 update) named in sources; INASL Puri III (2014) as the Indian source.
7. Fibrolamellar: DNAJB1-PRKACA fusion; better outcome after resection than classic HCC.

## Review (reviewer agent, 15 Dec 2026)

Fixed: Indian source renamed. "INASL Puri III (2014)" conflated two documents: the INASL HCC consensus is 2014 and
Puri III is its 2023 update (J Clin Exp Hepatol 2024). Now cited as both.
Confirmed: AASLD 2023 (US + AFP 6-monthly; Child C only if listed; visualisation score C -> CT/MRI or abbreviated MRI;
AFP >=20 or rising -> multiphase imaging). LI-RADS v2018 LR-5 rules (10-19 mm: APHE + washout or threshold growth;
capsule alone LR-4; >=20 mm APHE + any one feature); threshold growth >=50% in <=6 months; LR-M, LR-TIV. No newer
CT/MRI LI-RADS core version found. US LI-RADS as tabulated. EASL HCC CPG 2025 issued (J Hepatol 2025). Fibrolamellar
DNAJB1-PRKACA confirmed.
Still uncertain: HBV non-cirrhotic groups are the AASLD 2018 list; AASLD 2023 leans on risk scores (PAGE-B).
Consistency: `cirrhosis` says US "with or without AFP"; this note says "with AFP" per AASLD 2023. Not contradictory.
