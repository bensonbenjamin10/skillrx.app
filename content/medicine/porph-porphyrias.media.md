# Media plan: the porphyrias (ch. 416, topic 1 of 1)

One line per level-1 section: the media it has, or none and why. One picture, no video, one active lesson
(`b-po-lesson`: sort safe and unsafe drugs, give haem arginate, watch vital capacity, prevent with givosiran). It is the
only active lesson in chapter 416.

- `h-po-what`: none. The pathway is a table of enzymes; a pathway diagram would be a standard redraw (Cureus figures
  of the haem pathway are adapted from other sources, so not used).
- `h-po-attack`: none. The attack is a pattern of findings; there is nothing specific to photograph (dark urine
  photos are not diagnostic).
- `h-po-treat`: the active lesson.
- `h-po-skin`: one picture, `b-po-pct-image` after `b-po-pct`: tense bullae on the back of the hand in PCT. Teaches
  the site and the look of the blisters. An EPP picture would show little (no blisters), so none sought.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| porph-pct-hand-bullae | https://pmc-oa-opendata.s3.amazonaws.com/PMC11578537.1/cureus-0016-00000074091-i01.jpg | Porphyria cutanea tarda: bullae on the back of the hand (Figure 1) | Photo: Cureus 2024;16(11):e74091, CC BY 4.0, via PMC | 82a65ac3ff4a323948fa1a4ad937f53a67ada6c374705f0423b6c12c2fc6253d |

Licence: PMC11578537 `license_code` "CC BY" (S3 .json, read 17 Dec 2026). 750 x 653 px. Looked at: a hand only on a
black background, no face, no brand. Same article as the haemochromatosis MRI (a different figure). Rejected:
PMC6340172 Fig 1 (596 px); PMC12351416 Fig 1 (CC BY, 750 x 986) shows scattered healing erosions on a hand with
nail varnish, less clear than the bullae.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 416; `source.pages` 3237 to 3247. No block-level pages, figure numbers or quotations.
- One topic for an 11-page chapter, as the task asked; kept to AIP/acute hepatic porphyria, PCT and EPP. CEP, XLP and
  ALAD porphyria are named only in passing.
- Tuning: 4 sections, 32 blocks, 7 questions (1, 2, 2, 2), 17 cards (4, 4, 4, 5), 1 picture, 1 lesson.
- Consistency: PCT's link to HFE agrees with haemochrom-hfe-iron-overload.

## Verify

1. Spot urine PBG "usually more than 10 times the upper limit" in an attack (AGA 2023 says substantially elevated,
   often over 10-fold; some labs use 5-fold).
2. Haem arginate 3 mg/kg once daily for 4 days (Normosang SmPC; maximum 250 mg/day).
3. Drug safety statements: morphine, propranolol, paracetamol, gabapentin, levetiracetam safe; phenytoin,
   carbamazepine, valproate, barbiturates, sulfonamides, rifampicin, progestogens unsafe (NAPOS). Benzodiazepine for an
   emergency seizure (some lists flag diazepam; midazolam or lorazepam usually accepted).
4. ENVISION: 74% reduction in annualised attack rate; givosiran 2.5 mg/kg SC monthly; adverse effects (ALT,
   creatinine, homocysteine).
5. HCC surveillance in AHP "from about age 50" (AGA 2023).
6. PCT: venesection to ferritin about 20 micrograms/L; low-dose HCQ 100 mg twice weekly (Singal 2012 used 100 mg twice
   weekly; others 200 mg twice weekly).
7. VP plasma fluorescence peak 624 to 628 nm.
8. EPP: liver failure "in a few percent" (2 to 5%); afamelanotide implant; FECH IVS3-48C hypomorphic allele.
9. India block: lead in Ayurvedic preparations (Saper 2008, JAMA); availability of haem arginate in India is poor
   (not stated in the note; reviewer may add if confirmed).

## Review (reviewer agent, 17 Dec 2026)

Checked against AGA clinical practice update 2023 (Wang), ENVISION (Balwani 2020), NAPOS/EPNET drug lists, Singal 2012.
Fixed:
- Spot urine PBG: AGA 2023 says at least 5-fold the ULN in an attack, not "usually more than 10 times": `b-po-pbg`,
  `c-po-pbg`.
- Givosiran: "several a year" now "four or more a year in most programmes" (AGA 2023: recurrent attacks, 4 or more).
- `b-po-pct`: added the hepcidin link (HCV, alcohol and HFE lower hepcidin, so the liver loads iron).
- PCT picture alt: the large blister is at the base of the index finger, not over the MCP; corrected.
Confirmed: Verify 2 (haem arginate 3 mg/kg for 4 days; AGA 3 to 4 mg/kg for 3 to 5 days), 3, 4 (74% in AIP; 2.5 mg/kg
monthly SC), 5 (HCC surveillance from 50, 6-monthly ultrasound), 6, 7, 8. Saper 2008 JAMA citation correct. GnRH
analogue for cyclical attacks (AGA: limited success). Consistent with haemochromatosis note (PCT and HFE; same Cureus
article, different figures).
Still uncertain: haem arginate availability in India (not added).
Picture: re-downloaded, sha256 matches, 750 x 653, CC BY. Looked at it: hand only, black background, two tense
blisters on the index finger; the source patient was a C282Y homozygote, so the caption's haemochromatosis line is true.
