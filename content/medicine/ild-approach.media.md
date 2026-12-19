# Media plan: interstitial lung disease, the approach, HRCT patterns and hypersensitivity pneumonitis (ch. 293, topic 1 of 2)

One line per level-1 section: the media it carries, or none and why (`docs/agents/content-media.md` §1).
1 picture placed, no video, no active lesson (the chapter's one lesson is in `ild-ipf`).

- `h-ilda-what`: none. The groups of ILD and the history are a table and prose; a picture of a patient would be decorative.
- `h-ilda-hrct`: none placed. Wanted: a labelled HRCT panel of UIP vs NSIP vs HP side by side (Decode-style redraw or a
  CC BY review figure). The UIP scan sits in `ild-ipf`; not repeated here.
- `h-ilda-hp`: one picture, `b-ilda-hp-image` after `b-ilda-hp-dx`: axial CT of non-fibrotic HP with diffuse ground glass
  (kind: scan). Teaches what HP ground glass looks like next to the UIP scan in `ild-ipf`. Wanted later: an expiratory
  CT showing mosaic attenuation and air trapping (three-density pattern).
- `h-ilda-other`: none placed. Wanted: a silicosis film with upper-zone nodules and eggshell hilar calcification (two
  Europe PMC searches found no CC BY figure in the time cap); a LAM CT with round thin-walled cysts.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| ild-hp-ground-glass-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13725402.1/cureus-0018-00000117380-i02.webp | Axial CT: bilateral ground-glass attenuation in acute hypersensitivity pneumonitis (Figure 2) | CT: Cureus 2026;18(10):e117380, CC BY 4.0, via PMC | b9d244462897141b789708e0aceafcede37d6c16dacc36c1ebbc915dfff7d641 |

1599 × 1023 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Source caption: "Axial computed
tomography pulmonary angiography image. Red arrows indicate representative bilateral areas of ground-glass pulmonary
attenuation." The case (Cureus 2026) is acute HP from a domestic exposure; the caption says only what is visible.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 293; `source.pages` is the whole chapter, 2190 to 2196. No block page refs or figures.
- Scope: classification, history, HRCT patterns, tests, HP, CTD-ILD, drug, smoking-related, LAM, PAP, silicosis (India).
  IPF, antifibrotics, acute exacerbation and PPF are in `ild-ipf`. Sarcoidosis has its own chapter; named only.
- Tuning: 4 sections, 40 blocks, 9 questions (2, 2, 2, 3), 17 cards (4, 5, 3, 5), 1 picture.

## Verify

1. ILD India Registry figures: HP about 47%, CTD-ILD about 14%, IPF about 14%; 27 centres and over 1,000 patients
   (Singh S et al. AJRCCM 2017;195(6):801-813); air coolers and birds as the commonest antigens.
2. BAL cut-offs: lymphocytes above about 30% favouring HP (2020 HP guideline uses BAL lymphocytosis without a single
   cut-off); eosinophils above 25% for eosinophilic pneumonia.
3. LAM: VEGF-D above 800 pg/mL as diagnostic with typical cysts (ATS/JRS 2016/2017).
4. PAP: "inhaled GM-CSF is the newer option" (molgramostim, IMPALA-2); check regulatory status before naming.
5. Silicosis: notifiable under the Factories Act 1948 Third Schedule; Rajasthan Pneumoconiosis Policy 2019; Mandsaur
   slate-pencil and Khambhat agate as named exposures; "TB risk several-fold".
6. SSc-ILD options (mycophenolate first line; tocilizumab, rituximab, nintedanib) against ACR/CHEST 2023.
7. Radiation pneumonitis timing 1 to 6 months after radiotherapy.

## Reviewer (15 Dec 2026)

- 1 confirmed: 1,084 patients; HP 47.3%, CTD-ILD 13.9%, IPF 13.7% (Singh S et al. AJRCCM 2017;195(6):801-813, as cited in
  PMC5805254); air-cooler exposure recorded in about 48% of HP (causality debated).
- 2, 3, 6, 7 consistent with the 2020 HP guideline, ATS/JRS LAM guideline (VEGF-D 800 pg/mL) and ACR/CHEST 2023.
- 4 left unnamed (molgramostim regulatory status not confirmed); 5 consistent with Factories Act Third Schedule,
  Rajasthan policy 2019, NTEP TPT 2021 (silicosis a TPT risk group).
