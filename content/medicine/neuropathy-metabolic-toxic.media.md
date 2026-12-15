# Media plan: neuropathy-metabolic-toxic (chapter 446, topic 2 of 3: diabetic, nutritional and toxic neuropathies)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, no active lesson (the chapter's one lesson is in `neuropathy-approach`).

- `h-npm-diabetic`: none. Amyotrophy is a pattern of weakness and pain; a photo of thigh wasting would add little
  over the words.
- `h-npm-nutrition`: none placed. A sagittal and axial T2 cord MRI with the inverted V sign of subacute combined
  degeneration would teach; not searched within the time cap. Candidate for a later pass.
- `h-npm-toxic`: one picture.
  1. `b-npm-arsenic-image`, after `b-npm-arsenic`: toe hyperkeratosis, pigmentation and a Mees' line on a fingernail
     from one patient with arsenic poisoning. Teaches the skin and nail signs that make the diagnosis at the bedside.
- `h-npm-systemic`: none. Paraproteins and critical illness are tables and prose.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| arsenic-skin-nails-mees | https://pmc-oa-opendata.s3.amazonaws.com/PMC12916063.1/ftox-08-1722489-g002.jpg | Skin and nail signs of arsenic poisoning: toe hyperkeratosis, pigmentation and Mees' lines (Figure 2) | Photo: Front Toxicol 2026;8:1722489, CC BY 4.0, via PMC | fe2db138b7b3e48772b0fd0b6240db312099277fa7d598b22fb86a0632b85fb3 |

Licence read from the S3 `.json` (`license_code` "CC BY"). Size 659 x 244 (long side above 640). No face or brand.

## Drafting notes (builders, 15 Dec 2026)

- Source: Harrison's 21e, chapter 446; `source.pages` 3480 to 3500. No block-level pages or quotations.
- The distal symmetric diabetic neuropathy, its screening and foot care are in `dmc-nerve-foot-heart` (named in
  `b-npm-dm-intro` and the summary); this topic covers the other diabetic neuropathies. Dapsone appears in the drug
  table; leprosy itself is in `neuropathy-leprosy-vasculitic`.
- Two cards removed at completion (`c-npm-oxali`, `c-npm-ars-limit`) to keep `h-npm-toxic` within 5 cards; both
  facts stay in the blocks.
- Tuning: 4 sections, 30 blocks, 6 questions, 15 cards, 1 picture. Warm-up: `q-npm-amyotrophy`, `q-npm-arsenic`.

## Verify

1. Treatment-induced neuropathy of diabetes: HbA1c fall of more than about 2 points in 3 months (Gibbons and
   Freeman, Brain 2015).
2. ADA Standards of Care 2025: first-line drugs for painful diabetic neuropathy (gabapentinoids, SNRIs, TCAs; sodium
   channel blockers added in recent editions).
3. India B12 block: the CNNS 2016-18 adolescent B12 deficiency figure and the "large share of adults" in community
   studies are stated without numbers; add a named Indian study or keep general.
4. Arsenic: neuropathy 2 to 3 weeks after acute poisoning, GBS-like with early demyelinating features; 24-hour urine
   arsenic; safe limit 10 micrograms per litre (WHO; BIS 10500:2012 acceptable limit is 0.01 mg/L); the list of
   affected states.
5. OPIDN 1 to 3 weeks after organophosphate poisoning (neuropathy target esterase).
6. Thallium: alopecia 2 to 3 weeks after the neuropathy begins.
7. POEMS: lambda light chain in most, high VEGF; anti-MAG in IgM MGUS with very prolonged distal latencies.

### Reviewer checks (15 Dec 2026)

- 1: confirmed (Gibbons and Freeman, Brain 2015: HbA1c fall over 2 points in 3 months).
- 2: ADA Standards 2025 list gabapentinoids, SNRIs, TCAs and sodium channel blockers as initial drugs; added the
  sodium channel blockers to `b-npm-dm-pain`.
- 3: CNNS 2016-18: B12 deficiency in about a third of adolescents (same figure as `mega-causes-clinical`); added.
  Yajnik et al. JAPI 2006 is the community adult study.
- 4: acute arsenic neuropathy usually 1 to 3 weeks after ingestion (changed from "2 to 3" in block and card);
  WHO guideline 10 micrograms/L and BIS 10500:2012 0.01 mg/L with no relaxation confirmed; states (CGWB) confirmed.
- 5: OPIDN 1 to 3 weeks confirmed.
- 6: thallium alopecia is about 2 to 3 weeks after the poisoning, not after the neuropathy; reworded.
- 7: POEMS lambda in most, VEGF; anti-MAG with long distal latencies: confirmed.
- Consistent with `mega-*` (nitrous oxide, folate alone, metformin) and `dmc-nerve-foot-heart`.
