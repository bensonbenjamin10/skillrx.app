# Media plan: gbs-immune-neuropathies (chapter 447, one topic)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video. This topic holds chapter 447's one active lesson (`b-gbs-lesson`: a young man who cannot climb
stairs, taken through recognition, CSF timing, breathing watch and treatment), in `h-gbs-treat`.

- `h-gbs-recognise`: none. The variants and the mechanism are a table and words; a cartoon of molecular mimicry
  would be decorative, and a photo of bilateral facial palsy would show a face.
- `h-gbs-diagnose`: one picture.
  1. `b-gbs-roots-image`, after `b-gbs-tests`: sagittal contrast T1 MRI of the lumbar spine with enhancing cauda
     equina roots (three arrows). Teaches what "enhancing roots" looks like when CSF and conduction studies are
     unhelpful, and that the scan also excludes a cord lesion. The source patient had a recurrent, atypical GBS; the
     caption says only "a patient with GBS", which is true.
  A nerve conduction trace of AIDP (conduction block, temporal dispersion) would teach; none found in the time cap.
- `h-gbs-treat`: none. EGRIS and the 20-30-40 rule are numbers in a table and text; the active lesson carries the
  decisions. A photo of plasma exchange equipment would be decorative.
- `h-gbs-cidp`: none. A thickened-root ultrasound or MRI in CIDP would teach; none found in the time cap. Candidate
  for a later pass.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| gbs-cauda-equina-enhancement-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13502925.1/cureus-0018-00000113362-i01.webp | Spinal MRI showing enhancement of the cauda equina nerve roots in Guillain-Barré syndrome (Figure 1) | MRI: Cureus 2026;18(7):e113362, CC BY 4.0, via PMC | 379705484fa834673ad31637f722bc626ffbf923bffef11b6f0fb710e707991e |

Licence read from the S3 `.json` (`license_code` "CC BY"). Size 1600 x 2002. No face, no brand. Not used by any
other note (sha256 grep, 15 Dec 2026).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 447; `source.pages` is the whole chapter, 3501 to 3508. No block-level pages,
  figure numbers or quotations. Guidelines cited by name.
- One topic for an 8-page chapter: GBS and its variants, diagnosis and mimics, breathing watch and treatment, then
  CIDP, autoimmune nodopathy, MMN and paraprotein neuropathies (anti-MAG, POEMS) in the last section. No second topic
  needed; the brief allows one or two under 10 pages, and the CIDP section already holds 2 questions and 4 cards.
- Tuning: 4 sections, 47 blocks, 10 questions (2, 3, 3, 2), 18 cards (5, 4, 5, 4), 1 picture, 1 lesson (4 steps,
  6 minutes). Warm-up: `q-gbs-csf`, `q-gbs-steroid`.
- India angle: axonal GBS share, the Pune 2025 cluster, Covishield-associated facial diplegia, AFP surveillance
  (`b-gbs-india-aman`); IVIg cost, plasma exchange and small-volume plasma exchange, PM-JAY (`b-gbs-india-cost`);
  steroids first for CIDP on cost, and leprosy neuritis as a mimic (`b-gbs-india-cidp`).

## Verify

1. Incidence 1 to 2 per 100,000 a year; about two-thirds with a preceding infection in 4 to 6 weeks.
2. Normal or brisk reflexes early in up to about 1 in 10 (mostly AMAN); ventilation in about a fifth to a quarter.
3. GQ1b antibodies in about 90% of Miller Fisher syndrome; GT1a with GQ1b in pharyngeal-cervical-brachial GBS.
4. CSF protein normal in up to half in week one; cells usually under 5, over 50 against GBS (EAN/PNS 2023 says
   "over 50" as a red flag; some sources use 10 to 50 as "consider alternatives").
5. EGRIS points and risk bands (0 to 2 about 4%; 5 to 7 about two-thirds) as in Walgaard et al., Ann Neurol 2010.
6. 20-30-40 rule as written (VC under 20 mL/kg, MIP weaker than -30 cmH2O, MEP under 40 cmH2O).
7. EAN/PNS 2023: treat if unable to walk 10 m unaided; IVIg within 2 weeks, plasma exchange within 4 weeks; plasma
   exchange 200 to 250 mL/kg in about 5 exchanges; SID-GBS (Walgaard et al., Lancet Neurol 2021) no benefit, more
   serious adverse events.
8. Treatment-related fluctuation in about 1 in 10, within 8 weeks; three or more fluctuations or worsening after 8
   weeks suggests acute-onset CIDP.
9. Prognosis: about 80% walking at 6 months; mortality 3 to 7% in high-income countries; recurrence 2 to 5%;
   mEGOS time points (4 weeks, 3 and 6 months).
10. India block: axonal share "a third to a half" in Indian series (Kalita and Misra 2014; Sudulagunta 2015);
    Pune Jan to Feb 2025 cluster "more than 200 cases" and C. jejuni in water (check NCDC or Maharashtra DHS final
    count); Maramattom et al., Ann Neurol 2021 (Kerala, facial diplegia after ChAdOx1).
11. IVIg about 120 g for 60 kg and "several lakh rupees": confirm current Indian IVIg price range; SVPE source
    (Islam et al., Pilot Feasibility Stud 2017, Bangladesh) and whether Indian SVPE series exist to support "Indian
    centres report similar experience"; second SVPE source (Bihariesingh-Sanchit et al., J Glob Health 2025) is
    unconfirmed: check it exists, else remove. PM-JAY package coverage of GBS (IVIg or plasmapheresis) stated
    generally.
12. CIDP: EAN/PNS 2021 variant names (distal, multifocal, focal, motor, sensory); "demyelination in two nerves";
    pure motor CIDP worsening with steroids; efgartigimod approval for CIDP (FDA June 2024, ADHERE trial).
13. MMN: IgM anti-GM1 in about half; steroids may worsen it (EFNS/PNS 2010).
14. Nodopathy: IgG4 against NF155, CNTN1, Caspr1, NF140/186; rituximab response.
15. India CIDP block: steroids as usual first line in India on cost, azathioprine as sparer (practice statement, no
    Indian guideline named); NLEP as the source for leprosy neuritis.

## Reviewer (15 Dec 2026)

Confirmed against EAN/PNS 2023 GBS and EAN/PNS 2021 CIDP: items 1-9 (EGRIS bands per Walgaard 2010; lesson EGRIS 1+1+2 = 4 correct), 12-14.
Fixed:
- Item 10: the Pune outbreak was about 230 cases and 12 deaths, January to March 2025. The NIV investigation linked it mainly
  to C. jejuni, and norovirus was also found. Of 208 water samples, 1 had Campylobacter, and 24 of 66 poultry samples had
  it. No single source was proved, so "traced to contaminated water" was removed and the source was renamed to the NIV
  investigation.
- Item 11: Bihariesingh-Sanchit et al., J Glob Health 2025;15:04214 is real. It covers TPE in critically ill patients
  in LMICs and describes SVPE as used in India and Bangladesh, so it was kept with its correct title. "Indian centres
  report similar experience" was replaced by the Indian 25-patient SVPE series (1990, indexed in IMSEAR). Its authors and
  journal are not confirmed, so the source names only the title and year.
- ADHERE: the patients had responded to open-label efgartigimod (stage A), not specifically to IVIg. The relapse hazard
  ratio was 0.39. FDA approval came in June 2024.
- CIDP is defined as progression over "at least 8 weeks", not "more than 8 weeks".
- Typhoid distractor: changed from "not a recognised trigger" to "rarely reported".
Still uncertain: IVIg price range in India (kept as "several lakh"); PM-JAY package coverage, which is stated only in
general terms.
