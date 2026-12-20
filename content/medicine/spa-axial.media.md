# Media plan: spa-axial (topic 1 of 2: Axial spondyloarthritis)

Harrison's 21e ch. 362, pages 2790-2801. 1 picture placed. The chapter's one active lesson is here (`b-spax-lesson`,
section 4): a young man walked from inflammatory back pain to MRI, NSAIDs, TB screening and his first biologic.

- `h-spax-family`: none. Inflammatory back pain is a history, taught by the table; no picture adds to it.
- `h-spax-diagnose`: one picture. `b-spax-sacroiliitis-image`, after `b-spax-mri-pearl`: the same sacroiliac joints on X-ray
  (only slight sclerosis), CT and STIR MRI (bright bone marrow oedema). Why: shows in one figure why MRI finds
  non-radiographic axial SpA. A clean bamboo-spine X-ray was searched for; the only open candidate (J Clin Med 2026,
  Andersson lesion) was blurred and full of instrumentation, so it was rejected.
- `h-spax-beyond`: none. The extra-articular features are best as a table; a uveitis photo would show an eye (face risk).
- `h-spax-treat`: the active lesson. No picture: treatment is a sequence of decisions.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| spa-sacroiliitis-xray-ct-stir | https://pmc-oa-opendata.s3.amazonaws.com/PMC13535286.1/fmed-13-1932298-g0001.webp | Sacroiliac joints on X-ray, CT and STIR MRI: active sacroiliitis with a non-diagnostic X-ray (Figure 1) | Imaging: Front Med (Lausanne) 2026;13:1932298, CC BY 4.0, via PMC | a1bc6574d99267e21242f8afe5c92723bf25814a6c2978f06965328a39aa3a14 |

Licence checked in the article's S3 .json (`license_code` "CC BY"). Size 1417x1187. No faces or brand names. The sha256 is
not used by another note.

## Drafting notes (builder, 15 Dec 2026)

- Own words, from knowledge of the chapter and the named guidelines; no block-level pages.
- Tuning: 9 questions (2, 2, 2, 3 per section), 17 cards (4, 5, 3, 5), 1 picture, 1 lesson (5 steps, 7 min).
  Warm-up `q-spax-ibp`, `q-spax-asas`.

## Verify

1. ASAS inflammatory back pain (experts) criteria: 4 of 5 (onset before 40, insidious, better with exercise, not with rest,
   night pain improving on getting up), Sieper 2009.
2. ASAS axial SpA classification (Rudwaleit 2009): entry back pain 3 months or more, onset before 45; the list of SpA features.
3. Modified Schober "5 cm or more" normal; chest expansion "under 2.5 cm reduced"; occiput-to-wall any gap abnormal.
4. "CRP raised in only about half" of axial SpA; uveitis "about a third"; psoriasis "about 1 in 10"; clinical IBD "small minority".
5. Proportion of nr-axSpA progressing to radiographic disease ("a minority over a decade"); sex ratio roughly equal in nr-axSpA.
6. ASAS-EULAR 2022 (Ramiro, Ann Rheum Dis 2023): ASDAS 2.1 or more; at least two NSAIDs over 4 weeks in total; objective
   inflammation needed; TNFi, IL-17i or JAKi; review at 12 weeks or later; ASDAS fall of 1.1 or more = clinically important;
   tapering in sustained remission; no long-term systemic steroids; csDMARDs only for peripheral arthritis.
7. Bimekizumab approved for axial SpA; IL-23 and IL-12/23 inhibitors, apremilast, abatacept and rituximab ineffective in axial disease.
8. India block 1: Indian axial SpA features (younger onset, juvenile onset, more hip and peripheral disease); the cited authors
   (Malaviya AN; Aggarwal R) need exact citations or replacement.
9. India block 2: NTEP TPT 2021 regimens (6H, 3HP, 4R); "about a month" of TPT before a biologic (IRA consensus wording); IRA
   consensus citation; lower TB signal with IL-17 inhibitors.
10. Lesson: TPT "about 4 weeks" before adalimumab; 12-week review.

### Reviewer check (15 Dec 2026, different agent)

- Confirmed: 1-3 (Sieper 2009 IBP 4 of 5; Rudwaleit 2009 entry and arms and feature list; Schober, chest expansion,
  occiput-wall); 4-5 as rounded figures; 6 (Ramiro, Ann Rheum Dis 2023: ASDAS 2.1, two NSAIDs over 4 weeks, CRP/MRI/X-ray,
  TNFi/IL-17i/JAKi, 12 weeks, ASDAS fall 1.1, tapering, no long-term steroids, csDMARDs peripheral only); 7.
- Fixed 8: India block rewritten on Aggarwal R, Malaviya AN, Clin Rheumatol 2009;28:1199-1205 (mean onset about 24,
  about a fifth juvenile onset, two-thirds peripheral arthritis mostly knees and ankles, about 9-year delay). "More hip
  disease" removed: not in that source. Vague IRA source removed.
- Fixed 9: NTEP PMTPT 2021 FAQ: 6H and 3HP are the TPT regimens; 4R is only for contacts of INH-resistant TB, so removed
  (block and card). The "IRA consensus" citation could not be found; replaced by Malaviya AN et al., Indian J Rheumatol
  2018;13:233-239 (biologic started one month after chemoprophylaxis began; also usual ACR/BSR practice).
- 10 consistent with 9 and 6.
