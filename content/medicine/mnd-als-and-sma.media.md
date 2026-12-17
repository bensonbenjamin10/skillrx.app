# Media plan: ALS and other motor neuron diseases (topic 1 of 1)

Harrison's 21e ch. 437 (pp. 3410-3415). 1 picture placed, no video, no active lesson (the chapter's teaching is
recognition and timing of supports; the questions cover the decisions).

- `h-mnd-what`: none. Fasciculations and the split hand are movements or need a hand photo; a tongue photo shows a
  face. Candidate later: an open-licence video of tongue and limb fasciculations.
- `h-mnd-diagnosis`: none. Criteria and EMG findings are rules and a table; an EMG trace would need a labelled redraw
  (candidate for a Decode-style schematic: fibrillation, fasciculation potential, large motor unit).
- `h-mnd-treatment`: none. NIV and PEG are processes; a photo of a mask would be decorative.
- `h-mnd-other`: one picture. `b-mnd-hirayama-image` after `b-mnd-hirayama`: sagittal T2 MRI neutral and flexion.
  Teaches why the flexion view is needed, which prose alone does not.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| hirayama-flexion-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC9719732.1/cureus-0014-00000031099-i01.jpg | Hirayama disease on neutral and flexion sagittal T2 MRI of the cervical spine (Figure 1) | MRI: Cureus 2022;14(11):e31099, CC BY 4.0, via PMC | b97116c22ce0d9877d86c1137fbfe18e99f6757f872aed97fd9548386b6a1cb0 |

Licence read from the PMC open-data JSON: `license_code` "CC BY". Size 750 x 468 (JPEG). Sagittal head MRI shows no
identifiable face; no brand name. Not already in another note (sha256 grep, 17 Dec). Europe PMC returned 503; found
through OpenAlex. Article caption: neutral, cord atrophy C6-C7 with T2 hyperintensity C5-C7 (blue arrow); flexion,
forward displacement of the posterior dura (orange arrow). The flexion panel is small at phone width; reviewer to check
the arrowed area reads at 390 px.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 437, pages 3410 to 3415 (whole chapter). Original writing; guidelines by name only.
- Tuning: 4 sections, 41 blocks, 10 questions (2, 2, 3, 3), 18 cards (5, 5, 4, 4), 1 picture, no lesson.
- Not repeated here: ICU weakness and Guillain-Barre (other notes); myasthenia only as a mimic.

## Verify

1. Gold Coast 2020 wording (Shefner et al., Clin Neurophysiol 2020;131:1975-8) as paraphrased.
2. Median survival 3 to 5 years; about 10% beyond 10 years; two thirds limb onset.
3. Familial about 10%; SOD1 about 2% of all ALS; cognitive change "up to half", FTD "about 1 in 10 to 15".
4. PLS: "at least 2 to 4 years" of pure UMN signs (2020 consensus: probable at 2, definite at 4 years).
5. Riluzole survival benefit 2 to 3 months; LFT monitoring schedule (monthly for 3 months, then 3-monthly; SmPC).
6. Edaravone: EMA withdrawal/refusal (2019 application withdrawn); MCI186-19 enrichment criteria.
7. Tofersen: VALOR (NEJM 2022;387:1099-110), FDA accelerated approval April 2023, EMA approval 2024; adverse events.
8. NIV thresholds (FVC below 50%, SNIP below 40 cm H2O, PaCO2 above 45 mmHg) and Bourke 2006 (Lancet Neurol 2006;5:140-7).
9. Gastrostomy timing: weight loss about 10%, before FVC below 50% (NICE NG42, EAN 2024).
10. Nusinersen schedule (4 loading doses, then every 4 months); onasemnogene age label (under 2 years, varies by
    country); SMA type 1 survival "about 2 years" untreated.
11. India block: Indian ALS onset "about a decade earlier, often in the 40s" (several Indian series; reviewer to add
    one citation or soften); Nalini 2014 citation (Amyotroph Lateral Scler Frontotemporal Degener 2014;15:457-65,
    279 cases); Gourie-Devi and Nalini, J Neurol Sci 2003;209:13-7 (Madras MND variant). Tofersen availability in
    India.
12. EAN ALS guideline 2024 year; EAN/PNS MMN guideline 2021 (IVIg; steroids may worsen).
13. Kennedy disease CK "several times normal"; post-polio note (India polio-free certified 2014).

## Review (reviewer agent, 17 Dec 2026)

Confirmed, no change: Gold Coast 2020 paraphrase; El Escorial/Awaji; split hand; C9orf72 commonest in Europeans; SOD1
about 2%; PLS 2 to 4 years; riluzole 2-3 months and LFT schedule; tofersen (VALOR NEJM 2022;387:1099-110, FDA
accelerated approval April 2023, EU 2024, myelitis/radiculitis/raised CSF pressure); NIV thresholds (NICE NG42: FVC
below 50%, SNIP below 40, PaCO2 above 6 kPa) and Bourke 2006; gastrostomy before FVC below 50%; nusinersen 4 loading
doses then 4-monthly; Hirayama flexion MRI; Kennedy disease; MMN IVIg (steroids may worsen, EAN/PNS 2021). Citations
checked: Nalini 2014 monomelic amyotrophy 279 cases (ALS FTD 2014;15:457-65); Gourie-Devi and Nalini 2003 Madras MND
variant, seven patients (J Neurol Sci 2003;209:13-7).

Fixed:
- Edaravone: added the failed European phase 3 ADORE trial of daily oral edaravone (Ferrer; topline Jan 2024; full
  results Lancet Neurol 2026, ALSFRS-R difference 0.78, P = .49) and "application withdrawn in 2019" for the EMA.
- Long survivors "one in ten" changed to "5 to 10%".
- India ALS age claim: now sourced and softened ("younger than in Western cohorts, many in their 40s"), citing Nalini
  et al. J Neurol Sci 2008;272:60-70 (1,153 patients; abstract not retrieved, OpenAlex record checked) and supported by
  a Himachal cohort (J Neurosci Rural Pract 2018;9:305-11, most onset 40-49).
- Tofersen in India: "limited to a few centres" changed to "not routinely available" (no CDSCO approval found).
- Post-polio: "burden before 2014" corrected (last wild case 2011, certified polio-free 2014).
- Onasemnogene: "under 2 years in most labels" changed to "the US label: under 2 years" (EU label differs).
- Card c-mnd-c9: C9orf72 commonest in European ancestry; less common in Asian and Indian cohorts.
- Picture b-mnd-hirayama-image: licence CC BY re-read, sha256 matches, looked at it. Caption matches the article
  (C5-C7 T2 signal and thin cord neutral; posterior dura forward on flexion). Both arrows are large and read at 390 px.

Still uncertain: the exact mean onset age in Nalini 2008 (abstract not seen); tofersen access in India.
