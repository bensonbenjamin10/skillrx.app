# Media plan: myo-dystrophies (chapter 449, topic 1 of 2)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed, no video. No active lesson here: chapter 449's one lesson is in `myo-metabolic-channel` (thyrotoxic
periodic paralysis), where a step-by-step case teaches best.

- `h-myd-approach`: none. Patterns of weakness are a table; a generic "weak patient" photo would be decorative.
- `h-myd-dmd`: two pictures, after `b-myd-dmd-clin`.
  1. `b-myd-calf-image`: a boy's calves from behind, bulky calves with arrows (calf pseudohypertrophy). No face.
  2. `b-myd-gowers-image`: a boy pushing up from a couch on his hands, part of the Gowers sign; face blurred in the
     source, so not identifiable. 709 x 399, just above the 640 px floor.
- `h-myd-dm`: none placed. The DM1 face (ptosis, temporal wasting, balding) teaches but every candidate is a face,
  which the rule excludes. A grip myotonia video would teach; none searched within the time cap.
- `h-myd-others`: none placed. A back photo of FSHD scapular winging would teach; not found within the time cap
  (OpenAlex hits were reviews and molecular papers).

Cross-references, by name in prose: the note on myasthenia gravis (`mg-myasthenia-nmj`) for fatigable weakness;
the note on metabolic and channel myopathies (`myo-metabolic-channel`) for episodic weakness. Inflammatory myopathy
is named in the pattern table only; it is taught in `myositis-iim`.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| myd-dmd-calf-pseudohypertrophy | https://pmc-oa-opendata.s3.amazonaws.com/PMC13744631.1/cureus-0018-00000117664-i01.webp | Bilateral calf pseudohypertrophy in Duchenne muscular dystrophy (Figure 1) | Photo: Cureus 2026;18(10):e117664, CC BY 4.0, via PMC | 4df9a43edc73a5fa5bdbecd0bba9f51f6da0913a74b001d16fcd33e67fa934ab |
| myd-dmd-gowers-sign | https://pmc-oa-opendata.s3.amazonaws.com/PMC7752564.1/CCR3-8-2654-g003.jpg | Part of the Gowers sign in a boy with Duchenne muscular dystrophy (Figure 3) | Photo: Clin Case Rep 2020;8(12):2654-2660, CC BY 4.0, via PMC | 343df65f6f89fc51e5018e854a1d1893f24f8410310342102d6b53b7f98a3936 |

Both licences read from the S3 `.json` (`license_code` "CC BY"). Sizes 1600 x 1886 and 709 x 399. No identifiable
face (the Gowers photo's face is blurred in the source), no brand (a wall anatomy poster in the calf photo). Neither
is used by any other note (sha256 grep, 17 Dec 2026). Europe PMC returned 503; found through OpenAlex.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 449; `source.pages` is the whole chapter, 3516 to 3531 (both topics). No
  block-level pages, figure numbers or quotations.
- Split: this topic covers the approach to weakness and CK and the dystrophies; `myo-metabolic-channel` covers
  metabolic, mitochondrial, channel, drug and endocrine myopathies. Inflammatory myopathies are chapter 365
  (`myositis-iim`), not repeated.
- Tuning: 4 sections, 38 blocks, 6 questions (1, 2, 1, 2), 17 cards (4, 5, 4, 4), 2 pictures, no lesson. Warm-up:
  `q-myd-ck`, `q-myd-frame`.

## Verify

1. DMD incidence 1 in 3,500 to 5,000 male births; deletions about two-thirds, duplications about 10%; one-third new
   mutations; cognitive problems in about a third.
2. Loss of ambulation about 12 untreated; steroids prolong walking by 2 to 3 years; survival into the 30s.
3. Steroid doses (prednisolone 0.75 mg/kg/day, deflazacort 0.9 mg/kg/day) and start at 4 to 5 years (DMD Care
   Considerations 2018). Deflazacort: less weight gain, more cataract.
4. Vamorolone FDA approval October 2023 (age 2 and over); givinostat FDA March 2024 (age 6 and over).
5. Exon skipping: about 30% of boys amenable to one of the approved drugs (13% exon 51, 8% exon 53, 8% exon 45 often
   quoted).
6. Delandistrogene moxeparvovec: FDA June 2023 accelerated (ambulatory 4 to 5), June 2024 expansion; EMBARK missed
   its primary endpoint; acute liver failure deaths 2025; boxed warning and stop in non-ambulatory patients (check
   the exact current US label status); EU status; not available in India.
7. Ataluren: EU conditional authorisation not renewed (2024 to 2025); check final status.
8. ACE inhibitor by age 10 (DMD Care Considerations).
9. India: NPRD 2021 lists DMD (group 3) and one-time support up to ₹50 lakh at Centres of Excellence; the ICMR
   NRROID registry name and that it includes DMD; MLPA availability.
10. DM1: CTG in DMPK chr 19; DM2 CCTG in CNBP chr 3; mexiletine for myotonia; yearly ECG (Ashizawa 2018 consensus).
11. FSHD: D4Z4 at 4q35, SMCHD1 in FSHD2; hearing loss and retinal vasculopathy in severe early-onset cases.
12. LGMD 2018 ENMC nomenclature: R1 calpain-3, R2 dysferlin, R3 to R6 sarcoglycans (alpha, beta, gamma, delta).
13. GNE myopathy "reported often from India" (Indian series from NIMHANS and others).

## Review (reviewer agent, 17 Dec 2026)

Pictures checked: both S3 files' sha256 match; both `license_code` "CC BY". Gowers photo (PMC7752564 Fig 3,
"Part of Gowers' sign"): looked at it; the face is blurred in the source file itself and the article records
parental consent, so not identifiable; alt and caption match. Calf photo: no face; anatomy wall poster, no brand;
alt and caption match.

Confirmed: items 1 to 5, 8 (DMD Care Considerations 2018: steroids before decline, prednisone 0.75 and deflazacort
0.9 mg/kg/day, ACE inhibitor by 10), 10, 11, 12. Vamorolone FDA Oct 2023 (2 years and over); givinostat FDA March
2024 (6 and over).

Fixed:
- `b-myd-steroid`: steroids called "the only drugs proven ... across mutations", which contradicts givinostat
  (EPIDYS, any mutation) in the table below; now "the best-proven treatment for every mutation".
- Item 6, delandistrogene row: FDA (14 Nov 2025) added a boxed warning for acute serious liver injury and acute
  liver failure and removed the non-ambulatory indication; now ambulatory, 4 years and over. EU: CHMP negative
  opinion July 2025, refused. Row rewritten to say this.
- Item 7, ataluren: EC decision not to renew, 28 March 2025 (EMA EPAR); date added.

Still uncertain: item 9 (NPRD ₹50 lakh ceiling and NRROID wording not rechecked against the policy text); item 13.
