# Media plan: Renal artery stenosis (topic 1 of 1, Harrison's 21e ch. 278)

Wave 3 light note. 1 picture, no video, no active lesson.

- `h-rvd-suspect`: none. The clues are a list; a picture of a bruit or a small kidney adds little.
- `h-rvd-test`: one CT angiogram with histology (`b-rvd-fmd-image`): medial FMD, the string-of-beads renal artery
  away from the ostium. It teaches the site rule in the pearl beside it. A catheter angiogram (PMC1973079) was
  rejected: long side 600 px.
- `h-rvd-treat`: none. The decisions (medicines, few stents) are text and questions.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| fmd-renal-string-of-beads-cta | https://pmc-oa-opendata.s3.amazonaws.com/PMC4444794.1/13244_2015_382_Fig2_HTML.jpg | Medial fibromuscular dysplasia: string-of-beads renal artery on CT angiography, with histology (Figure 2) | CT and histology: Insights Imaging 2015;6(3):295-307, CC BY 4.0, via PMC | 0af0c704ba42ffee4d7c0d1bfa729c4974c79953dd9a1e347ac6f5e3430ae8cd |

Licence checked in PMC4444794.1.json on the S3 copy: `license_code` "CC BY". 396 x 702 px. No face, no brand name.
Europe PMC returned 503; found through OpenAlex.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 278, pages 2088 to 2090. Original writing; guidelines named only.
- Tuning: 3 sections, 19 blocks, 4 questions (1, 1, 2), 10 cards (3, 2, 5), 1 picture, 0 lessons.
  Warm-up: `q-rvd-clue`, `q-rvd-fmd`.
- Cross-references by exact title: "Large-vessel vasculitis: giant cell arteritis and Takayasu arteritis";
  "Secondary, resistant and emergency hypertension".

## Verify

1. Duplex threshold: peak systolic velocity over about 200 cm/s (some use 180) for 60% or more stenosis.
2. Gadolinium caution below eGFR 30 (group II agents lower NSF risk).
3. ASTRAL (2009) and CORAL (2014): no benefit of stenting added to medical therapy for BP, renal or CV outcomes;
   CORAL showed a small systolic BP difference (about 2 mmHg), described as "not enough to matter".
4. Revascularisation indications (ESC 2024 HTN, ESC 2017 PAD, AHA): recurrent flash pulmonary oedema, rapidly
   declining function with bilateral or solitary-kidney stenosis, truly resistant hypertension.
5. FMD: balloon angioplasty without stent first-line (International FMD consensus 2019); women 15 to 50 years.
6. ACE inhibitor: creatinine rise over 30% threshold (NICE and ESC use 30%); recheck in 1 to 2 weeks.
7. India block: Indian Takayasu series show more abdominal aorta and renal artery involvement (type IV/V) than
   Japanese; hypertension the commonest presentation. Sources named are ITAC cohort reports and ITAS2010 (Misra R
   et al., Rheumatology 2013): confirm the citation details.

## Review (reviewer agent, 17 Dec 2026)

Fixed:
- Added ESC 2024 peripheral arterial and aortic diseases guideline (it covers renal artery disease: duplex first-line I-B; routine revascularisation of unilateral atherosclerotic RAS III-A; FMD primary balloon angioplasty with bail-out stenting IIa-B).
- FMD "women aged 15 to 50" changed to "mostly women, often young, but any age" (registry mean age at diagnosis about 50).
- India source: unverifiable "ITAC cohort reports, Indian Rheumatology Association" replaced by the CMC Vellore cohort (Danda, Goel et al., Rheumatology 2021;60:2246-55: Hata type V commonest, 51%; renal arteries often involved). ITAS2010 (Misra et al., Rheumatology 2013) kept.

Confirmed: 1, 2, 3 (ASTRAL, CORAL), 4, 5, 6. Consistent with "Secondary, resistant and emergency hypertension".
Picture: viewed. Coronal CTA MIP of the right renal artery with mid-artery beading, plus a medial fibrosis histology section; caption confirmed against the article's own legend (PMC4444794 XML). CC BY, sha256 matches, 396 x 702 (long side 702 meets the 640 px rule).
