# Media plan: crc-polyps-screening-genetics (topic 1 of 2, ch. 81 Lower Gastrointestinal Cancers)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video. This topic holds chapter 81's one active lesson (`b-crcs-lynch-lesson`: choose the tumour test, read
an MLH1 loss, plan for the carrier and family, sort Lynch from FAP features), closing `h-crcs-hered`.

- `h-crcs-burden`: none. Pathways and risk factors are a table and a list; a histology slide of an adenoma would be
  decorative here.
- `h-crcs-polyps`: none placed. A colonoscopy still of a sessile serrated lesion (flat, mucus-capped) would teach why
  it is missed; the search for one (Europe PMC) kept failing with 503 errors inside the 20-minute cap. Candidate for a
  later pass.
- `h-crcs-hered`: one picture.
  1. `b-crcs-fap-image`, after `b-crcs-polyposis`: colonoscopy of the transverse colon carpeted with adenomas in FAP.
     Shows what "hundreds to thousands of adenomas" means and why colectomy, not polypectomy, is the treatment.
- `h-crcs-screen`: none. Tests and intervals are a table and an algorithm; a FIT kit photo would show a brand.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| crc-fap-colonoscopy-polyps | https://pmc-oa-opendata.s3.amazonaws.com/PMC9138202.1/cureus-0014-00000024603-i01.jpg | Colonoscopy of the transverse colon in familial adenomatous polyposis (Figure 1) | Colonoscopy: Cureus 2022;14(4):e24603, CC BY 4.0, via PMC | 6a17af9eac22d714c6f39858d545eab243b419baf0cff36e10ac6a9eb16aeecf |

Checked: licence_code "CC BY" in the S3 JSON; 750 x 584 px; looked at by eye (a little pixelated at full size but the
polyp carpet is clear); no brand name or face; the source caption is "Transverse colon per colonoscopy". The sha256 is
not used by any other note.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 81 (pages 636 to 642, the whole chapter range). No block-level pages, figure numbers
  or quotations. Written from knowledge of the chapter and the named guidelines; no book PDF.
- Scope: epidemiology, pathways, polyps and surveillance intervals, Lynch, polyposis syndromes, colitis surveillance,
  screening. Presentation, staging, CEA, treatment and anal cancer are topic 2 (`crc-staging-treatment`).
- Tuning: 8 questions (at most 3 per section), 16 cards (3 to 5 per section), 1 lesson (4 steps, 5 minutes), 1 picture.

## Verify

1. USMSTF 2020 intervals as tabulated (1-2 TA <10 mm 7-10 y; 3-4 <10 mm 3-5 y; 5-10 or advanced 3 y; SSL >=10 mm or
   dysplasia, TSA 3 y; >10 adenomas 1 y; piecemeal >=20 mm 6 months).
2. Pathway shares (CIN 70-85%, MSI about 15% with about 3% Lynch, serrated 15-20%) are commonly taught figures.
3. Lynch colonoscopy start ages (20-25 MLH1/MSH2; about 30-35 MSH6/PMS2) and hysterectomy-BSO around 40: NCCN wording
   varies by gene; check the current NCCN table.
4. Aspirin in Lynch (CAPP2): dose left unstated on purpose (CaPP3 compared doses).
5. Family-history rule (USMSTF 2017): colonoscopy at 40 or 10 years before the youngest case, every 5 years; FDR >=60:
   start at 40, average-risk intervals.
6. USPSTF 2021: 45-75 (B for 45-49, A for 50-75), 76-85 individual (C). Test intervals as tabulated; colonoscopy
   perforation "about 1 in 2,000 to 3,000" is a rough figure.
7. India: "no national colorectal screening programme" and NP-NCD screening oral, breast, cervical from 30 (current
   MoHFW operational guidelines); Indian claims of more young-onset and rectal cancers are from hospital series,
   named generally.
8. IBD surveillance from about 8 years after onset; PSC at diagnosis and yearly (BSG/ECCO/AGA).

## Review (reviewer agent, 15 Dec 2026)

Checked every block, question, lesson step and card. No errors found; no changes to the JSON.
1. Confirmed: USMSTF 2020 intervals as tabulated (incl. SSL >=10 mm/dysplasia and TSA 3 y; piecemeal >=20 mm 6 months).
2. Confirmed as standard teaching figures (CIN 70-85%, MSI ~15%, Lynch ~3%).
3. Confirmed against NCCN genetic/familial high-risk (colorectal): MLH1/MSH2/EPCAM colonoscopy from 20-25 every 1-2 y; MSH6/PMS2 from 30-35. Hysterectomy-BSO "often around 40" kept general.
4. Aspirin dose left unstated (CaPP3): agreed.
5. Confirmed: USMSTF 2017 family-history rules.
6. Confirmed: USPSTF 2021 (45-49 B, 50-75 A, 76-85 C) and intervals; perforation figure is rough (USPSTF ~3 per 10,000).
7. India: no national CRC screening; NP-NCD screens oral, breast, cervix from 30. Kept.
8. IBD surveillance from 8 years; PSC from diagnosis, yearly: consistent with `biliary-cbd-cholangitis-cancer`.
Universal tumour MMR testing and the MLH1 -> BRAF/methylation -> germline order match NCCN.
