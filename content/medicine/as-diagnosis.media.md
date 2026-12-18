# Media plan: as-diagnosis (topic 1 of 2: Aortic stenosis, causes, signs and grading severity)

Harrison's 21e ch. 261, pages 1978-1985. 3 pictures placed. No active lesson here: the chapter's one lesson is in
`as-treatment` (the heart team decision). Discordant grading is taught by the algorithm block `b-asd-algorithm`.

- `h-asd-causes`: one picture. `b-asd-bicuspid-image`, after `b-asd-calcific`: operative photograph of a heavily
  calcified bicuspid valve and the mechanical prosthesis that replaced it. Why: shows that "calcific AS" means rigid
  nodular calcium, not thin leaflets. The prosthesis carries no visible brand.
- `h-asd-clinical`: none. The signs are sounds and pulses; a phonocardiogram or audio would teach the late-peaking
  murmur better than a still picture. Candidate for a later short audio or video (own recording).
- `h-asd-echo`: two pictures. `b-asd-doppler-image`, after `b-asd-echo-intro`: continuous-wave Doppler with Vmax
  4.63 m/s and mean gradient 58 mmHg. Why: the reader sees where the three numbers come from. `b-asd-ct-image`, after
  `b-asd-ct`: gated CT of a severely calcified bicuspid valve. Why: the calcium score is a picture of calcium load.
- `h-asd-course`: none. Rates and intervals are numbers; a table carries them.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| as-calcified-bicuspid-surgery | https://pmc-oa-opendata.s3.amazonaws.com/PMC13426875.1/cureus-0018-00000111905-i03.jpg | Heavily calcified bicuspid aortic valve at surgery, and the mechanical valve that replaced it (Figure 3) | Surgery: Cureus 2026;18(7):e111905, CC BY 4.0, via PMC | 58b0e0ab33556c9d6de1abce55297b7e22fed038a9135e3beee699f8fab2772c |
| as-doppler-severe | https://pmc-oa-opendata.s3.amazonaws.com/PMC13531054.1/gr1.webp | Continuous-wave Doppler of severe bicuspid aortic stenosis (Figure 1) | Echo: JACC Case Rep 2026;31(34):109110, CC BY 4.0, via PMC | 28b353ecb49fde03ce1ca28939d205622e431fb9583a5f157fdc11ae9d92e892 |
| as-calcified-bicuspid-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13689759.1/gr2.webp | Gated CT: severely calcified bicuspid aortic valve (Figure 2) | CT: JACC Case Rep 2026;31(41):109639, CC BY 4.0, via PMC | 8900a41e56ac3e3699911e8af52af89a252a507e53f2aab9a2a2002ae30abe1b |

Licences checked in each article's S3 .json (`license_code` "CC BY"). Sizes: 750x268, 1600x931, 1600x747.

## Drafting notes (builder, 14 Dec 2026)

- Written in our own words from knowledge of the chapter and the guidelines in `source.guidelines`; no block-level
  pages. Scope: causes, pathophysiology, clinical features, echo grading (LFLG, dobutamine, CT calcium), natural
  history and follow-up. Indications, SAVR vs TAVI and the asymptomatic trials are in `as-treatment`.
- Tuning: 9 questions (2, 2, 3, 2 per section), 18 cards (5, 4, 5, 4), 3 pictures. Warm-up `q-asd-grade` and
  `q-asd-course`, each asked in the note after its teaching blocks.

## Verify

1. Mild AS cut-offs in `b-asd-grading` (velocity 2.6 to 2.9 m/s; indexed area over 0.85; DVI over 0.50) as in
   EACVI/ASE 2017; ACC/AHA stage B starts at 2.0 m/s. Check ESC/EACTS 2025 did not change the severe cut-offs.
2. CT calcium thresholds (highly likely 3000/1600, likely 2000/1200, unlikely 1600/800 Agatston units) against the
   ESC/EACTS 2025 table.
3. Dobutamine: dose "up to about 20 micrograms/kg/min"; flow reserve as stroke volume rise of 20% or more.
4. Progression rates (0.3 m/s, 7 mmHg, 0.1 cm² a year) and asymptomatic sudden death "about 1% a year".
5. Ross and Braunwald survival figures (5, 3, 2 years) stated as averages from the classic series.
6. Echo follow-up intervals (mild 3 to 5 y, moderate 1 to 2 y, severe 6 to 12 months) per ACC/AHA 2020; ESC suggests
   6 months for severe.
7. Exercise test abnormal criteria (symptoms, BP fall below baseline or failure to rise, complex ventricular
   arrhythmia).
8. India block: Manjunath CN et al., Indian Heart J 2014 (single-centre pattern series) stated qualitatively; check
   that it reports calcific and bicuspid as the main causes of isolated AS. Second source line ("WHO and ICMR") is
   generic: replace with a specific citation or remove.
9. "Statins do not slow AS" (SALTIRE 2005, SEAS 2008, ASTRONOMER 2010).

## Reviewer verification (14 Dec 2026, separate reviewer agent)

- 1, 6: Severe cut-offs (4.0 m/s, 40 mmHg, 1.0 cm², indexed 0.6) unchanged in ESC/EACTS 2025 (Praz F et al., Eur Heart
  J 2025, doi 10.1093/eurheartj/ehaf194, via ESC Cardiopractice summary, Bohbot Y). ESC advises 6-monthly follow-up in
  severe AS; ACC/AHA 2020 6 to 12 months. Kept as written.
- 2: CT calcium thresholds (3000/1600, 2000/1200, 1600/800) confirmed in the ESC 2025 summary. Confirmed.
- Low flow SVi 35 mL/m² or less: confirmed in ESC/EACTS 2025 revised-recommendations table. The guideline also
  discusses sex-specific flow considerations; not added.
- 7: FIXED. Exercise BP criterion was "falls below baseline or fails to rise" (older wording). Now: ACC/AHA 2020 fall
  of 10 mmHg or more from baseline; ESC sustained fall of more than 20 mmHg. `q-asd-exercise` stem changed to a fall
  from 140 to 115 mmHg so it meets both; card `c-asd-abnormal-exercise` updated.
- 8: FIXED. Manjunath CN et al., Indian Heart J 2014;66(3):320-6 (PMC4121759): 13,289 patients, rheumatic 64.3% of
  valve disease; isolated AS 65.0% degenerative, 33.9% bicuspid, 1.1% rheumatic. India block now states these
  figures. Generic "WHO and ICMR" source removed; unsourced "calcific AS rising" claim removed.
- 3, 4, 5, 9: standard textbook values (dobutamine to 20 µg/kg/min, 20% SV rise; Otto progression rates; Ross and
  Braunwald 1968; SALTIRE/SEAS/ASTRONOMER neutral). Not contradicted by current guidelines; kept.
