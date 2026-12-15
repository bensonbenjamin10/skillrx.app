# Media plan: thyrotoxicosis, causes, Graves disease and the work-up (ch. 384, topic 1 of 2)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed, no video, no lesson (the chapter's lesson is thyroid storm in `thyrotox-treatment`).

- `h-tt-causes`: none. The uptake split is a table; a scan picture is placed where the work-up is taught.
- `h-tt-clin`: one picture.
  1. `b-tt-dermo-image`, after `b-tt-graves`: thyroid dermopathy, an indurated plaque over the dorsum of the foot
     (kind photo). Teaches a Graves-only sign. No face; painted toenails, no brand.
  No Graves orbitopathy photograph: such photos almost always show an identifiable face.
- `h-tt-workup`: one picture.
  2. `b-tt-scan-image`, after `b-tt-tests`: technetium scintigraphy in Graves disease with diffuse intense uptake
     (kind scan). Teaches the high-uptake pattern; the caption contrasts toxic adenoma and thyroiditis.
- `h-tt-thyroiditis`: none. A subacute thyroiditis scan with absent uptake would add little after the Graves scan
  and its caption; none with a clear open licence was found in time.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| thyrotox-dermopathy-foot | https://pmc-oa-opendata.s3.amazonaws.com/PMC13525185.1/cureus-0018-00000113624-i01.webp | Thyroid dermopathy, indurated plaque on the dorsum of the foot (Figure 1) | Photo: Cureus 2026;18(7):e113624, CC BY 4.0, via PMC | 5aca8119eb05af192e76ae492a6d2a4d093692f5f0ff44af378cdc82af8cea98 |
| thyrotox-graves-scintigraphy | https://pmc-oa-opendata.s3.amazonaws.com/PMC13322744.1/CCR3-14-e73055-g001.jpg | Thyroid scintigraphy in Graves disease, diffuse increased uptake (Figure 1) | Scan: Clin Case Rep 2026;14(7):e73055, CC BY 4.0, via PMC | 05dff7df1580d5911df34bd9cdb3d43e2e06c33b988bc8512e7ec05ba0f9b1c8 |

1599 × 1183 px and 709 × 932 px. Licences checked in the PMC open-data JSON: `license_code` "CC BY" for both.
The source caption of the scan says only "Nuclear scan image of the patient" (a Graves case); our caption describes
what is visible. Reviewer: confirm the tracer from the article text if possible.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 384; `source.pages` 2938 to 2945. No block-level pages, figures or quotations.
- Scope: causes, clinical features and diagnosis. Treatment, storm, pregnancy and orbitopathy treatment sit in
  `thyrotox-treatment`.
- Tuning: 4 sections, 33 blocks, 8 questions (1, 2, 3, 2), 16 cards.

## Verify

1. India block: Usha Menon V et al, J Indian Med Assoc 2009;107:72-7 (Kerala, undetected thyroid dysfunction):
   confirm citation. Jod-Basedow after salt iodisation stated generally, no figure.
2. Graves: women 5 to 10 times; dermopathy "a few per cent"; acropachy rare; orbitopathy visible in a minority,
   severe in a few per cent; CAS 3 or more of 7 = active (EUGOGO 2021).
3. T3 to T4 ratio above 20 (ng/µg) favouring hyperthyroidism over thyroiditis (ATA 2016).
4. Biotin: stop 2 days before testing (some sources say longer for very high doses).
5. Subacute thyroiditis: prednisolone 40 mg tapered; minority permanently hypothyroid.
6. Amiodarone (ETA 2018): type 1 thionamide plus perchlorate; type 2 prednisolone about 3 months; mixed both;
   checkpoint inhibitor thyroiditis commoner with anti-PD-1.
7. Thyrotoxic periodic paralysis: acetazolamide not useful (may worsen); rebound hyperkalaemia with replacement.

### Reviewer check (15 Dec 2026)

- Confirmed: Usha Menon 2009 citation (J Indian Med Assoc 2009;107:72-7); Graves 5 to 10 times in women; CAS 3 or
  more of 7 (EUGOGO 2021); biotin stop at least 2 days; ETA 2018 amiodarone types and treatment; anti-PD-1 thyroiditis
  commoner than anti-CTLA-4; prednisolone 40 mg tapered for subacute thyroiditis.
- Fixed: T3 to T4 ratio specified as total T3 to total T4 (ATA 2016, ng/µg). Pregnancy reference updated to ATA 2026.
- Still uncertain: scan tracer for the Graves scintigram not confirmed from the article text.
