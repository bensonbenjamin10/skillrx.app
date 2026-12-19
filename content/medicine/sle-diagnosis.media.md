# Media plan: lupus, who gets it, the autoantibodies and the 2019 criteria (topic 1 of 3)

Harrison's 21e, chapter 356, Systemic Lupus Erythematosus; `source.pages` is the whole chapter, 2736 to 2748. No
block-level pages, figure numbers or quotations. 1 picture placed, no video, no active lesson (the chapter's one
lesson is in `sle-organs`).

- `h-sld-why`: none. Pathogenesis is a chain of steps; a schematic would repeat the text. Drug-induced lupus is a table.
- `h-sld-antibodies`: picture `b-sld-ana-image` after `b-sld-ana` (picture pass 18 Dec): HEp-2 IIF pattern panel,
  homogeneous (AC-1), dense fine speckled, centromere and five others, from the ICAP consensus report (PMC4542633 Fig
  2, CC BY 4.0, 708 x 1059, no face, no brand).
- `h-sld-features`: none placed. A malar rash sparing the nasolabial folds and a discoid scalp plaque would teach
  best, but open-licence photos show identifiable faces; wanted later as a Decode-style redraw or a cropped photo
  without a face.
- `h-sld-criteria`: none. The criteria are a table; a picture adds nothing.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| hep2-ana-patterns | https://pmc-oa-opendata.s3.amazonaws.com/PMC4542633.1/fimmu-06-00412-g002.jpg | Representative HEp-2 cell ANA patterns, AC-1 to AC-23 (Figure 2) | Micrograph: Front Immunol 2015;6:412, CC BY 4.0, via PMC | a5fbc825d1837f8d0984ab94e787a2f7da848730c50db45251c39306a76b48bb |

## Verify

1. EULAR/ACR 2019 weights and thresholds (fever above 38.3 °C; leucopenia below 4,000; platelets below 100,000;
   proteinuria above 0.5 g/24 h; joint item definition) and the validation figures 96.1% sensitivity, 93.4% specificity.
2. Antibody frequencies in the table (ANA about 98%, anti-dsDNA about 70%, anti-Sm 25 to 30%, anti-Ro about 30%,
   anti-La about 10%, anti-RNP about 30%, anti-ribosomal P about 15%, antiphospholipid 30 to 40%, anti-histone up to
   70%): Harrison's-style round figures, check against the chapter's table.
3. Congenital heart block risk with anti-Ro: about 2% first pregnancy, 15 to 20% after an affected child.
4. Discoid lupus alone progressing to SLE "about 1 in 20" (literature ranges 5 to 10%).
5. INSPIRE block: started 2019, multicentre; claims kept qualitative (mucocutaneous, haematological and kidney disease
   common; early deaths from infection and active disease; anti-Sm and nephritis more common than in white European
   cohorts). Check the INSPIRE mortality paper's citation and adjust the second source line.
6. Drug-induced SCLE triggers (hydrochlorothiazide, terbinafine, PPIs).

### Reviewer check (15 Dec 2026)

- 1 confirmed: all EULAR/ACR 2019 weights, thresholds and the joint definition match Aringer et al., Ann Rheum Dis 2019
  (96.1% sensitivity, 93.4% specificity). Fixed `q-sld-ana-again`: the rash, ulcers and leucopenia scored 9, not over
  10 (ulcers share the rash's domain). Leucopenia is now a platelet count of 60,000/µL (6 + 4 = 10).
- 2 adjusted: anti-RNP now 30 to 40%, anti-ribosomal P 15 to 20% (usual published ranges); others kept.
- 3 confirmed (about 2%, recurrence 15 to 20%). The placenta timing is now "second trimester", with heart block usually
  appearing between 18 and 24 weeks, in place of "from 16 weeks".
- 4 changed to "about 5 to 10%".
- 5 corrected. INSPIRE mortality (Rheumatology (Oxford) 2023, PMID 37018148; 2,072 patients): 47% of deaths came in
  the first 6 months, mostly from active disease, with infection next. The text said infection first. Design paper
  citation confirmed: Rheumatol Int 2021;41(5):887-894.
- 6 kept (standard triggers).
