# Media plan: chronic pancreatitis, tropical and autoimmune (topic 2 of 2, ch. 348)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures, no
video, no active lesson (the chapter's one lesson is in `panc-acute`).

- `h-pc-causes`: none. TIGAR-O is a table; tropical pancreatitis is shown by the X-ray and CT in the next section.
- `h-pc-dx`: picture after `b-pc-clinical`: **pancreatic calculi on a plain X-ray**, frontal and lateral
  (`b-pc-xray-image`), the classic exam film of calcific (tropical) pancreatitis. Picture after `b-pc-tests`:
  **calcifications along an atrophic pancreas on non-contrast CT** in fibrocalculous pancreatic diabetes
  (`b-pc-ct-image`).
- `h-pc-manage`: none. Pain steps, enzymes and diabetes are decisions and doses; an operation diagram would need our
  own schematic (possible later: lateral pancreaticojejunostomy vs Frey vs Beger, a Decode-style drawing).
- `h-pc-comp`: none found. An IgG4 sausage pancreas CT with a capsule-like rim would teach; not searched within the time
  cap. Candidate for later.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| panc-calculi-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13748112.1/CCR3-14-e73909-g002.webp | Plain X-ray abdomen showing pancreatic calculi at L2-L3, frontal and lateral views (Figure 2) | X-ray: Clin Case Rep 2026;14(11):e73909, CC BY 4.0, via PMC | 2993dfb2a9dbda0add531ff7cf19485f6646db25a49e39a80c28d08263979cc3 |
| panc-fcpd-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12499759.1/medi-104-e44613-g002.jpg | Plain CT showing multiple pancreatic calcifications and a dilated main pancreatic duct in fibrocalculous pancreatic diabetes (Figure 2) | CT: Medicine (Baltimore) 2025;104(40):e44613, CC BY 4.0, via PMC | f99b862aaf269d2c43a6e4ec23e2d07f15f09884d2404d800dffa42a313eba42 |

Licences checked on the PMC open-data JSON: both `license_code` "CC BY". Sizes 1064 x 836 and 800 x 480. No faces or
names. The X-ray case is chronic calcific pancreatitis presenting with lupus; the caption speaks only to the stones.
The CT file holds the axial panel only; the caption describes that panel (the coronal view named in the source caption
is not in the file). Considered and not used: PMC8051216 Fig 1 (FCPD X-ray and CT, 771 px wide, small panels),
PMC13748112 Fig 3 (coronal CT, burned-in scanner text).

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, ch. 348, pages 2657-2670 (whole chapter). No book PDF; written from knowledge of the chapter
  and the named guidelines.
- Tuning: 8 questions (at most 3 per section), 19 cards, 2 pictures, 0 lessons.

## Verify

1. Balakrishnan 2008 (JOP) figures: "most idiopathic, most of the rest alcohol" (recalled as about 60% idiopathic,
   about 39% alcohol).
2. Midha 2010 (Gut): proportion of Indian idiopathic CP with SPINK1/CFTR variants ("a large share").
3. Steatorrhoea after about 90% loss of enzyme output (DiMagno 1973).
4. Alcohol threshold "about five drinks a day" (NAPS2) and "small minority of heavy drinkers".
5. Plain X-ray calcification "only a minority" overall; common in tropical disease.
6. Faecal elastase cut-offs 200 and 100 µg/g.
7. PERT dose 40,000 to 50,000 lipase units per main meal, half with snacks (UEG 2017; AGA 2023 states 500 units/kg per
   meal, up to 2,500 units/kg per meal).
8. ESWL for stones over 5 mm in head or body (ESGE 2019); ESCAPE (Issa, JAMA 2020) outcome as stated.
9. Antioxidants: Bhardwaj 2009 (AIIMS, positive) vs Siriwardena 2012 (ANTICIPATE, negative); ACG 2020 stance on
   antioxidants and on enzymes for pain.
10. Pregabalin trial (Olesen, Gastroenterology 2011).
11. Type 3c diabetes: metformin first in mild cases (ACG 2020 / expert reviews).
12. AIP: IgG4 above 2 times normal as strongly suggestive; prednisolone 0.6 to 1 mg/kg/day for 2 to 4 weeks; type 2
    with IBD and rare relapse (ICDC 2011, international consensus on treatment 2017).
13. Pancreatic ascites: fluid amylase above 1,000 U/L, high protein, low SAAG.
14. Cancer risk wording for hereditary and tropical pancreatitis (no figures given on purpose).

## Review (reviewer agent, 15 Dec 2026)

1. Confirmed: Balakrishnan 2008, 1,086 patients, about 60% idiopathic, about 39% alcohol.
2. Confirmed: Midha, Gut 2010 (AIIMS), SPINK1 and CFTR in idiopathic CP.
3, 4, 6. Confirmed (DiMagno 90%; NAPS2 five drinks a day; faecal elastase 200 and 100 µg/g).
7. Confirmed: AGA 2023 EPI update starts at least 40,000 USP units lipase per meal and 20,000 per snack; UEG 2017 40,000-50,000. Text consistent.
8. Confirmed: ESGE 2019 ESWL for obstructive MPD stones over 5 mm in head/body; ESCAPE (Issa, JAMA 2020) early surgery gave lower pain scores than endoscopy first.
9-13. Consistent with Bhardwaj 2009, ANTICIPATE 2012, Olesen 2011, ICDC 2011 and the 2017 AIP treatment consensus.
Fixed: tropical pancreatitis was first described in Indonesia (Zuidema, 1950s); Kerala (Geevarghese) made it known. Fixed: Tandan ESWL source is Indian J Gastroenterol 2010;29:143-8 (1,006 patients), not Gastrointest Endosc.
Still uncertain: metformin first in mild type 3c (expert opinion, not a guideline recommendation).
