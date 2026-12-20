# Media plan: Prion diseases (topic 1 of 1, Harrison's 21e ch. 438, pages 3416-3421)

Wave 3 light note. One picture (DWI cortical ribboning), no video, no active lesson: the decisions (which test, how to
handle instruments) are taught by the question cases.

- `h-prion-think`: none. The forms table carries the section; no picture of spongiform histology adds to a bedside decision.
- `h-prion-tests`: image `b-prion-mri-image`, axial DWI and FLAIR in sporadic CJD (cortical ribbon and caudate). The
  sign is visual and the DWI-versus-FLAIR contrast is the lesson.
- `h-prion-care`: none, why: counselling and palliation are not visual.
- `h-prion-ic`: none. The decontamination table is the teaching object.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| cjd-dwi-cortical-ribbon | https://pmc-oa-opendata.s3.amazonaws.com/PMC6384041.1/cureus-0010-00000003725-i01.jpg | Diffusion-weighted and FLAIR MRI in sporadic Creutzfeldt-Jakob disease (Figure 1) | MRI: Cureus 2018;10(12):e3725, CC BY 4.0, via PMC | b2cd2879adaa025c81e5b042d3e41eaab1838e15fbb80c92d6cdecabf619f845 |

Licence checked on the PMC open-data JSON: `license_code` "CC BY". 800 x 496 JPEG. No names, faces or brand names
visible (two axial MRI slices labelled A and B, with arrows). Not used by any other note (sha256 grep, 17 Dec 2026).

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 438. Original writing.
- Tuning: 4 sections, 25 blocks, 5 questions (1, 2, 1, 1), 11 cards (5, 3, 1, 2), 1 picture, 0 lessons.
  Warm-up: `q-prion-mri`, `q-prion-instruments`.
- Cross-reference: none needed; the movement disorders note mentions CJD only in passing.

## Verify

1. Sporadic CJD incidence about 1 to 2 per million a year; peak onset 55-75; most die within a year.
2. Shares: sporadic about 85%, genetic 10-15%, acquired under 1%. E200K the commonest familial CJD mutation.
3. MRI DWI sensitivity about 90% for sporadic CJD; no enhancement; pulvinar sign in variant CJD (posterior thalamus
   brighter than anterior putamen).
4. Second-generation CSF RT-QuIC sensitivity above 90%, specificity close to 100%; skin and olfactory RT-QuIC.
5. EEG periodic sharp-wave complexes about 1 Hz in about two thirds, usually late.
6. Failed drugs: quinacrine (PRION-1), doxycycline, pentosan polysulfate; antisense PrP-lowering drug (ION717) in trials.
7. Infectivity classes (WHO 1999): high = brain, spinal cord, eye (posterior), pituitary; lymphoid tissue for vCJD;
   CSF low. WHO methods: 1 N NaOH or 20,000 ppm hypochlorite for 1 hour then autoclave 121 °C 1 hour; porous-load
   134 °C for 18 minutes. Formalin does not inactivate prions.
8. LGI1 encephalitis: faciobrachial dystonic seizures, hyponatraemia; a CSF cell count above about 5 argues against CJD.
9. India block: Satishchandra P, Shankar SK, "Creutzfeldt-Jakob disease in India (1971-1990)", Neuroepidemiology
   (volume, year and pages to confirm; year may be 1991 or 1992). "No vCJD reported from India" and "RT-QuIC only at a
   few reference laboratories" (NIMHANS?) to confirm.
10. CDC 2018 sporadic CJD criteria and Hermann et al. Lancet Neurol 2021 (biomarkers and diagnostic guidelines) as named.

## Review (reviewer agent, 17 Dec 2026)

Picture looked at (downloaded from S3, sha256 matches, 800 x 496, CC BY per PMC open-data JSON). Source caption:
Case 1, DWI with asymmetric neocortical and striatal signal, FLAIR less. FIXED alt text: arrows sit on the left of
the image, frontal and posterior (not "right frontal and parietal lobes", which assumed laterality and lobe).
1-5 confirmed (source article itself gives RT-QuIC sens 87-91%, spec 98-100%; PSWC in half to two thirds, late).
6 FIXED: ION717 antisense trial is in people with prion disease, not carriers: now "in early trials".
7 WHO 1999 methods confirmed as written for instruments. FIXED surfaces row: WHO says flood with NaOH or undiluted
hypochlorite for 1 hour, then mop up and rinse (was "as above").
8 kept. 9 FIXED source: Neuroepidemiology 1991;10(1):27-32 (Karger). "No vCJD in India" and "RT-QuIC at a few
reference labs" left as general statements; not independently confirmed.
10 CDC criteria confirmed: probable sCJD = neuropsychiatric disorder plus positive RT-QuIC in CSF or other tissue, or
the clinical route (RPD + 2 of 4 features + EEG, 14-3-3 under 2 years, or DWI/FLAIR caudate-putamen or 2+ cortical
regions). Note's table matches. Hermann et al. Lancet Neurol 2021 confirmed.
