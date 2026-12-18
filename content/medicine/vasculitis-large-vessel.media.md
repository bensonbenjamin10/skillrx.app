# Media plan: vasculitis-large-vessel (topic 2 of 3: giant cell arteritis and Takayasu arteritis)

Harrison's 21e ch. 363, pages 2802 to 2816. 2 pictures placed, no video. This topic holds the chapter's one active
lesson (`b-vlv-lesson`, one GCA patient from a transient visual warning through same-day steroid, the test, and a
steroid-sparing plan; 4 steps, 6 minutes), closing `h-vlv-gca-tx` (followed only by its question).

- `h-vlv-gca`: none. The symptoms are best taught as words and the criteria table; a temporal artery photo would show
  a face.
- `h-vlv-gca-tx`: one picture and the lesson.
  1. `b-vlv-halo-image`, after `b-vlv-gca-dx`: colour Doppler of the temporal artery in cross-section, dark halo
     around a narrowed lumen. Image is low resolution (upsampled to 1600 px) but the halo is plain; replace if a
     sharper CC BY halo is found. A biopsy micrograph with giant cells was not found in the time cap.
- `h-vlv-tak`: one picture.
  2. `b-vlv-tak-image`, after `b-vlv-numano`: five-panel CT angiogram of abdominal Takayasu (thick aorta, SMA ostial
     stenosis, occluded left renal artery, atrophic kidney). Chosen because it shows the Numano IV/V renovascular pattern
     common in India. Two panels carry small French labels from the source.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| gca-temporal-halo-us | https://pmc-oa-opendata.s3.amazonaws.com/PMC13696942.1/cureus-0018-00000116951-i01.webp | Temporal artery colour Doppler ultrasound showing the halo sign (Figure 1) | Ultrasound: Cureus 2026;18(9):e116951, CC BY 4.0, via PMC | 4cb2700d51f2fe6e76b953fb2b3f0fbbf47a7cca70d1258eb01eb36d4120f570 |
| takayasu-abdominal-aorta-cta | https://pmc-oa-opendata.s3.amazonaws.com/PMC13363348.1/cureus-0018-00000110793-i01.jpg | CT angiography of Takayasu arteritis involving the abdominal aorta, mesenteric and renal arteries (Figure 1) | CT angiography: Cureus 2026;18(6):e110793, CC BY 4.0, via PMC | 00004749c4f5d9829da4cea6a9f2b93cc0373fcd58cd417fa51e9d133219fd11 |

Both licence_code "CC BY" from the S3 .json. 1600 x 1600 and 750 x 423 px. Checked by eye: no faces, no brand names.
Neither sha256 is used by another note (grepped). Two other Takayasu figures (PMC13575784, 600 px) were rejected as
below 640 px.

## Drafting notes (builder, 15 Dec 2026)

- Tuning: 3 sections, 31 blocks, 6 questions (1, 3, 2), 14 cards (5, 4, 5), 2 pictures, 1 lesson.
  Warm-up: `q-vlv-jaw`, `q-vlv-tak`.

## Verify

1. ACR/EULAR 2022 GCA criteria points (biopsy/halo +5; sudden visual loss +3; ESR 50 or CRP 10 +3; others +2;
   threshold 6; age 50 or more).
2. ACR/EULAR 2022 Takayasu: entry age 60 or less with imaging; arm SBP difference 20 mmHg item.
3. EULAR 2023 imaging recommendations: ultrasound of temporal and axillary arteries first in suspected GCA.
4. Biopsy length at least 1 cm (ACR 2021); biopsy stays positive for about 2 weeks or more on steroid.
5. IV methylprednisolone 500 to 1,000 mg x3 days for visual loss; prednisolone 40 to 60 mg (EULAR 2018).
6. GiACTA: tocilizumab 162 mg weekly with 26-week taper; ACR 2021 recommends tocilizumab with GC for new GCA;
   EULAR 2018 for relapsing or high-risk. Upadacitinib approval for GCA (FDA, April 2025; SELECT-GCA).
7. "About half of GCA have PMR"; Takayasu "commonest large-vessel vasculitis in India".
8. India block: Indian pattern Numano IV/V predominance; ITAS2010 reference (Misra R et al. Rheumatology (Oxford)
   2013;52:1795-801): check citation.
9. ACR 2021 favours TNF inhibitor over tocilizumab for refractory Takayasu.

## Review (reviewer agent, 15 Dec 2026)

Fixed: EULAR LVV management updated to the 2025 EULAR PMR/LVV recommendations (Rec 4: 40 to 60 mg, taper to 15 to
20 mg by months 2 to 3, aim to stop by 12 to 18 months; Rec 7: tocilizumab or upadacitinib for refractory, relapsing
or high steroid-risk GCA, methotrexate alternative; Rec 8: Takayasu DMARD from the start, tocilizumab or TNFi if
refractory). Source list and question references now cite EULAR 2025. Upadacitinib wording now "US FDA, 2025"
(approved 29 April 2025, AbbVie release). Confirmed: ACR/EULAR 2022 GCA and TAK items; Numano types; GiACTA (Stone
NEJM 2017;377:317-28); ACR 2021 (TCZ for new GCA; TNFi over TCZ in refractory TAK; biopsy over 1 cm); ITAS2010
citation (Misra R et al. Rheumatology 2013;52:1795-801, PubMed 23594468). Item 5 IV methylprednisolone dose not in
EULAR 2025 summary; kept as "many give".
