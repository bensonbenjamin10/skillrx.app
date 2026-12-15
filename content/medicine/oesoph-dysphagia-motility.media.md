# Media plan: dysphagia, achalasia and oesophageal motility disorders (topic 1 of 2, ch. 323)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture, no
video, and the chapter's one active lesson (`b-odm-lesson`: sort the history, pick the first test, read the HRM,
choose the treatment, then reflux after POEM).

- `h-odm-approach`: none. The history is sorted best as a table; a picture of a patient swallowing would be
  decorative. A Zenker's barium swallow would help but none with a clear licence was found in the time.
- `h-odm-tests`: none. An HRM topography plot of each Chicago 4.0 pattern would teach well, but no CC BY set was found;
  the Chicago table carries it. Candidate for a Decode-style redraw of types I, II and III.
- `h-odm-achalasia`: picture after `b-odm-ach-clin`: **achalasia in one patient** (`b-odm-ach-image`): endoscopy with
  retained food, CT of the dilated oesophagus, a barium 'bird's beak' and POEM views. Teaches the barium sign and what
  POEM does. Then the active lesson `b-odm-lesson`.
- `h-odm-other`: none. Rings, webs and spasm are taught by their stories; no picture found in the time.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| achalasia-egd-ct-barium-poem | https://pmc-oa-opendata.s3.amazonaws.com/PMC13745273.1/fmed-13-1994033-g001.webp | Achalasia: endoscopy, CT, barium 'bird's beak' and POEM in one patient (Figure 1) | Images: Front Med (Lausanne) 2026;13:1994033, CC BY 4.0, via PMC | 8866362bb598a2b909a06b1793e21ff83d66634d2b54fac8b84afd25faaeba6f |

Licence checked on the PMC open-data JSON: `license_code` "CC BY". Size 1600 x 728 (eight panels, A to H). No faces
or names. Europe PMC search returned 503 errors for most queries in this run, so few candidates were seen.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, ch. 323, pages 2423-2433 (whole chapter). No book PDF; written from knowledge of the
  chapter and the named guidelines. No block-level pages or figure numbers.
- Scope: dysphagia approach, tests, achalasia, spasm, scleroderma, rings, webs, Zenker's. GERD, Barrett's, EoE,
  infective, pill and caustic oesophagitis are topic 2 (`oesoph-gerd-oesophagitis`).
- Tuning: 4 sections, 42 blocks, 10 questions (2, 2, 3, 3), 18 cards (4, 5, 5, 4), 1 picture, 1 active lesson
  (5 steps, 6 minutes).

## Verify

1. Chicago 4.0 thresholds as stated: IRP upper limit 15 mmHg supine (Medtronic catheter; varies by system); type II
   pressurisation and type III premature contractions in 20% or more; DES distal latency under 4.5 s in 20% or more;
   hypercontractile DCI above 8000 in 20% or more; IEM more than 70% ineffective or 50% or more failed; protocol
   10 supine plus 5 upright swallows.
2. Pneumatic dilation perforation "about 1 to 2%"; balloon sizes 30, 35, 40 mm.
3. Schatzki ring symptomatic below "about 13 mm".
4. Pseudoachalasia clues: age over about 55, history under a year (thresholds vary between sources).
5. Werner YB et al, NEJM 2019;381:2219-29 (POEM vs LHM: reflux oesophagitis more common after POEM).
6. ESNM/UEG 2020 achalasia guideline citation (Oude Nijhuis, UEG J 2020;8:13-33).
7. India block: Nabi Z et al, Endosc Int Open 2017;5:E331-9 (AIG Hyderabad POEM in over 400 patients); NCRP 2020
   statement on high oesophageal cancer rates in the north-east.
8. Food bolus: endoscopy within 24 hours, emergent if unable to handle secretions (ASGE/ESGE).

## Review (reviewer agent, 15 Dec 2026)

- Confirmed: Chicago 4.0 thresholds (Yadlapati, NGM 2021;33:e14058); Werner NEJM 2019;381:2219-29; Oude Nijhuis UEG J
  2020;8:13-33; Vaezi ACG 2020; Nabi Z et al, Endosc Int Open 2017;5:E331-9 (408 achalasia patients, AIG Hyderabad);
  food bolus timing (ASGE/ESGE); balloon sizes and ~1-2% perforation.
- Fixed: table caption "ESGE/UEG" to "UEG/ESNM" (the 2020 European guideline is UEG/ESNM). Schatzki ring: rings wider
  than ~20 mm rarely cause symptoms; under ~13 mm usually do (the old text said "above 13 mm rarely").
- Left as approximate: pseudoachalasia age cut-off (Tucker criteria use over 50; "about 55" kept with "about").
