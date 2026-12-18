# Media plan: osteoporosis, risk, DXA, FRAX and who to treat (ch. 411, topic 1 of 2)

One line per level-1 section: the media it has, or none and why. 2 pictures (picture pass). No active lesson (the chapter's one
lesson is in osteo-treatment).

- `h-osd-biology`: none. Remodelling and drug targets read well as text and a table; a Decode-style schematic of the
  RANKL/OPG and sclerostin/Wnt pathways (our own) would help later, not placed now.
- `h-osd-risk`: none. Risk factors and secondary causes are lists and a table; a photograph would be decorative.
- `h-osd-dxa`: 2 pictures (picture pass, 18 Dec 2026) after `b-osd-vfa`: `b-osd-vfx-xray`, lateral and frontal spine
  films with wedge, biconcave and end-plate fractures (arrows); `b-osd-vfx-ct`, sagittal CT with a Genant grade 3
  fracture reported as degenerative (CC BY-NC: agreement, LEGAL-PENDING).
- `h-osd-frax`: none. Thresholds are a table and an algorithm; a FRAX screenshot would show a third party's interface.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| osteoporosis-vertebral-fractures-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13873789.1/fendo-17-2008936-g002.webp | Spine radiographs: multiple wedge, biconcave and end-plate vertebral deformities (Figure 2) | Radiograph: Front Endocrinol (Lausanne) 2026;17:2008936, CC BY 4.0, via PMC | 3e07b07c6a0cab807d724b6ba3c739db366f9aceec4c3c7197a50c0b6844474c |
| vertebral-fracture-missed-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13796566.1/198_2026_8204_Fig3_HTML.webp | Sagittal CT: Genant grade 3 vertebral fracture reported as degenerative change (Figure 3) | CT: Osteoporos Int 2026;37(11):2925-35, CC BY-NC 4.0, via PMC (licence agreement, LEGAL-PENDING) | df2f718b730828e2a25b7e6112390a30620099bfef91d24e9a0b927e699faff6 |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 411; `source.pages` is the whole chapter, 3191 to 3208. No block-level pages, no figure
  numbers, no quotations. Written from knowledge of the chapter and the named guidelines.
- Tuning: 4 sections, 34 blocks, 6 questions (1, 1, 2, 2), 17 cards (5, 4, 4, 4), 0 pictures, 0 lessons.
- Cross-references in text: calcium-hypocalcaemia (osteomalacia), calcium-hyperparathyroidism (secondary causes),
  osteo-treatment.

## Verify

1. Remodelling timings (resorption about 3 weeks, formation about 3 months) and peak bone mass by the late twenties.
2. Clinical diagnosis with T-score -1.0 to -2.5 plus proximal humerus, pelvis or distal forearm fracture (NBHA 2014,
   AACE 2020 wording).
3. "Half or more of men have a secondary cause" (published ranges 30 to 60%).
4. Screening ages (women 65, men 70) and DXA monitoring interval; least significant change "about 3 to 5% at the spine".
5. Height-loss triggers for VFA (4 cm historic, 2 cm measured) and Genant percentages (20-25, 25-40, over 40).
6. FRAX glucocorticoid adjustment (+15% major, +20% hip for over 7.5 mg/day) and input age range 40 to 90.
7. AACE 2020 very-high-risk list, especially T-score "below -3.0" and FRAX major above 30%, hip above 4.5%.
8. Endocrine Society 2019/2020 very-high-risk wording ("severe osteoporosis, T-score -2.5 or lower with multiple
   vertebral fractures") and that romosozumab or PTH analogue is first-line there.
9. India: "hip fractures about a decade earlier"; FRAX India built on Rohtak data (Dhanwal 2013 title and journal);
   Indian Menopause Society 2019-2020 update citation (J Midlife Health 2020) and its advice on thresholds and
   Caucasian reference data; Khadilkar and Mandlik 2015 title.
10. ISCD 2023 official positions named in source.guidelines: confirm the year of the latest adult positions.

## Reviewer checks (15 Dec 2026)

- Confirmed: NBHA 2014 clinical diagnosis; ISCD VFA height-loss triggers (4 cm historical, 2 cm measured) and Genant grades; FRAX age 40-90 and glucocorticoid adjustment (x1.15 major, x1.2 hip, as also used in ACR 2022); AACE 2020 very-high-risk list (T below -3.0, FRAX major above 30%, hip above 4.5%); Endocrine Society 2019/2020 anabolic-first wording; ISCD 2023 adult positions; IMS update 2019-2020 (J Midlife Health 2020).
- Fixed: men's secondary-cause share now "roughly 30 to 60%" (was "half or more"); least significant change now about 3% spine, 5% total hip (ISCD precision minima); Dhanwal 2013 and Khadilkar 2015 titles corrected.
- Still uncertain: "hip fractures about a decade earlier" in India (widely cited, review-level evidence only).
