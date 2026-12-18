# Media plan: severe malaria (topic 2 of 3, ch. 224)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 3 pictures
wanted, no video, and the chapter's one active lesson (`b-msv-lesson`, written in the note). No image or media-slot
blocks are written: the content head sources and inserts them after the blocks named.

- `h-msv-criteria`: picture `b-msv-film-img` after `b-msv-why` (picture pass, 18 Dec 2026): thin blood film of
  falciparum hyperparasitaemia, rings in most red cells and several multiply infected cells (IJID Reg 2025, CC BY
  4.0). No labelled schizont or pigmented neutrophil in it; the text carries those.
- `h-msv-organs`: picture `b-msv-retinopathy-img` after `b-msv-retinopathy` (picture pass, 18 Dec 2026): two fundus
  photographs of malarial retinopathy, macular whitening, haemorrhages, white-centred haemorrhages and vessel
  discolouration, arrowed by the authors (Malar J 2023, CC BY 4.0).
- `h-msv-treatment`: none placed. Wanted: preparing injectable artesunate (vial, bicarbonate ampoule, dilution to 10
  or 20 mg/mL) as a step strip; this needs our own photograph or a simulated teaching image (ADR-0010), and vial
  photos carry brand names. The active lesson `b-msv-lesson` closes this section.
- `h-msv-special`: none. Pregnancy, children and the India block read well as text and the Blantyre table; a photo of
  a sick child would be decorative.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| pf-hyperparasitaemia-film | https://pmc-oa-opendata.s3.amazonaws.com/PMC12142352.1/gr1.jpg | Thin blood film, falciparum hyperparasitaemia with multiply infected red cells (Figure 1) | Micrograph: IJID Reg 2025;15:100644, CC BY 4.0, via PMC | 1d39adace7a590b73e2c4c4918c704d4b6d639cce25100cd9ba150077dd891b3 |
| malarial-retinopathy-fundus | https://pmc-oa-opendata.s3.amazonaws.com/PMC10131356.1/12936_2023_4566_Fig2_HTML.jpg | Malarial retinopathy on fundus photographs: macular whitening, haemorrhages, vessel change (Figure 2) | Photo: Malar J 2023;22:139, CC BY 4.0, via PMC | a29dda8a23596b20d2c73d03d375a6d369772bfc37a35c325632cca37ea5e8c6 |

Licences read from the PMC S3 .json (license_code "CC BY", 4.0 in the article). Sizes 625 x 701 and 1594 x 949. No faces, no brand names.

## Drafting notes (author, 14 Dec 2026)

- Source: Harrison's 21e, chapter 224; `source.pages` is the chapter's whole range 1719-1734. No block-level pages,
  figure numbers or quotations. Written from knowledge of the chapter and the named guidelines; no book PDF.
- Scope kept to topic 2: pathogenesis only as far as it explains severity (topic 1 has the rest); diagnosis tests,
  uncomplicated treatment, ACT doses and prevention are topic 3.
- Verify before sign-off: (1) WHO severe criteria thresholds as tabulated (2015 guidelines, carried into the
  consolidated guidelines); some older Indian guidance used hyperparasitaemia above 5% in low-transmission settings,
  left out. (2) Severe malaria in the first trimester: WHO says artesunate in all trimesters; check what the current
  NCVBDC policy says about quinine as an alternative. (3) Paediatric transfusion threshold: WHO's 5 g/dL is for
  high-transmission areas; the note says "a higher threshold where transmission is low" without a number. (4)
  Arteether 150 mg IM daily for 3 days (adults) per Indian guidance. (5) Cerebral malaria mortality "15 to 20%" and
  sequelae "about 1 in 10 children" are approximate. (6) Rectal artesunate 10 mg/kg, under 6 years (WHO 2023 wording).
- Tuning: 10 questions (at most 3 per section), 18 cards (4-5 per section), 1 active lesson (5 steps, 6 min),
  3 pictures planned.

## Review (reviewer agent, 14 Dec 2026)

- Confirmed: (1) WHO severe criteria thresholds as tabulated (WHO 2014/2015 severe malaria criteria; knowlesi 100,000 and 20,000/µL; vivax without density thresholds). (2) India's National Drug Policy (2013) allows artemisinin derivatives for severe malaria in any trimester; block reworded from "older Indian guidance preferred quinine". (3) Paediatric transfusion: left without a low-transmission number. (4) Arteether 150 mg IM daily x 3 days, adults only, not children (NCVBDC National Drug Policy 2013). (5) Cerebral malaria ~15-20% mortality, ~10% child sequelae: Harrison; kept. (6) Rectal artesunate 10 mg/kg, under 6 years (WHO 2023, "The use of rectal artesunate as a pre-referral treatment").
- Fixed: cerebral malaria coma must persist >30 minutes after a seizure (WHO definition; was "an hour") in block, card, question and trap. Retinopathy softened from "seen in no other coma" to "rarely seen". Exchange transfusion: "not recommended" (dropped attribution "by WHO"). India block: dropped unverified "many PHCs" supply claim.
