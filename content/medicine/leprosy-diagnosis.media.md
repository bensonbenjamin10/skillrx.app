# Media plan: leprosy, the spectrum, the signs and the diagnosis (chapter 179, topic 1 of 2)

One line per level-1 section: the media it carries, or none and why. 3 pictures placed, no video, no active lesson
(the chapter's one lesson sits in `leprosy-treatment-reactions`, where a step-by-step case teaches best).

- `h-lpd-organism`: none. Transmission and epidemiology are facts and numbers; a photo of a bacillus culture or a
  map would be decorative.
- `h-lpd-spectrum`: none. The Ridley-Jopling table carries the spectrum; a lepromatous histology picture is placed in
  section 4 (Fite stain), where it teaches the biopsy.
- `h-lpd-clinical`: two pictures.
  1. `b-lpd-ll-image` after `b-lpd-skin`: lepromatous ear lobe infiltration and trunk nodules, before and after MDT
     (photo). Teaches the look of lepromatous infiltration that prose describes poorly.
  2. `b-lpd-patch-image` after `b-lpd-eye`: faint hypopigmented anaesthetic patches on dark skin (photo). Teaches that
     a leprosy patch is pale, not white, and easy to miss.
- `h-lpd-diagnosis`: one picture.
  3. `b-lpd-fite-image` after `b-lpd-pbmb-table`: Fite-Faraco stain, red bacilli in foamy macrophages (micrograph).
     Teaches what a multibacillary biopsy shows.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| leprosy-lepromatous-ear-nodules | https://pmc-oa-opendata.s3.amazonaws.com/PMC13773659.1/cureus-0018-00000118084-i01.webp | Lepromatous leprosy: ear lobe infiltration and trunk nodules before and after MDT (Figure 1) | Photograph: Cureus 2026;18(10):e118084, CC BY 4.0, via PMC | 997b16cb497b77fd47e328ffd5e1cacd71a249edbcba49c853cdebb4d117bbfe |
| leprosy-hypopigmented-patches | https://pmc-oa-opendata.s3.amazonaws.com/PMC7470402.1/acmi-1-046-g001.jpg | Hypopigmented anaesthetic leprosy patches on the back and shoulder (Figure 1) | Photograph: Access Microbiol 2019;1(8):e000046, CC BY 4.0, via PMC | 8290ef26aa0436397c3e4edcb4f9212dfe3ffa815bba8602bf2afbc692d07b91 |
| leprosy-fite-faraco-afb | https://pmc-oa-opendata.s3.amazonaws.com/PMC13744612.1/cureus-0018-00000117657-i04.webp | Fite-Faraco stain showing acid-fast bacilli in foamy histiocytes (Figure 4) | Stain: Cureus 2026;18(10):e117657, CC BY 4.0, via PMC | 3bf4f299b64171faf525be9c8a5e7b3730ebe7793fffcc057729e49dcf7a69ba |

Rejected: an ENL photo set (PMC13728645, brand lettering on underwear) and a multibacillary set (PMC13789455, brand
lettering on a sheet and a partly covered face).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 179; `source.pages` is the whole chapter, 1382 to 1391. No block-level pages or
  figure numbers. Guidelines cited by name only.
- Not taught here: MDT doses, adverse effects, reactions, neuritis, disability grading, SDR-PEP (topic 2). The
  neuropathy detail of pure neural leprosy is cross-referred to `neuropathy-leprosy-vasculitic` (chapter 446).
- Tuning: 4 sections, 39 blocks, 8 questions (1, 2, 2, 3 per section), 18 cards (4, 4, 5, 5), 3 pictures.

## Verify

1. Global and Indian new-case numbers (about 1.8 lakh and 1 lakh; India more than half) and child share (about 5%):
   WHO Weekly Epidemiological Record global leprosy update 2024 (2023 data).
2. National elimination (prevalence below 1 per 10,000) reached in December 2005; the named states above it.
3. National Strategic Plan and Roadmap for Leprosy 2023 to 2027 target: interrupt transmission by 2027.
4. Lepers Act 1898 repealed in 2016; divorce-law amendment (Personal Laws (Amendment) Act 2019).
5. NLEP PB/MB definition (1 to 5 lesions with no or one nerve trunk) versus WHO 2018 (any nerve involvement is MB).
   Check the current NLEP operational guidelines wording.
6. MDT completion windows: PB 6 doses within 9 months, MB 12 doses within 18 months.
7. BI scale anchors (1+ = 1 to 10 bacilli per 100 fields; 6+ = over 1,000 per field) and BI fall of about one log a year.
8. Doubling time 12 to 14 days; optimal temperature 27 to 30 degrees Celsius.
9. Bacterial index ranges per Ridley-Jopling class in the table (approximate by design).
10. ASHA incentives for case detection and completion under NLEP; SPARSH campaign from 30 January; Nikusth portal name.

## Review (reviewer agent, 15 Dec 2026)

Fixed:
- PB/MB table and decision node: the NLEP row gave the old Indian rule (one nerve trunk allowed in PB; MB needs more
  than one). From 1 April 2025 the NLEP uses the WHO definitions (PB 1 to 5 lesions, no nerve, smear negative; MB
  more than 5 lesions, one or more nerves, or smear positive) with three-drug MDT for both (DGHS NLEP page;
  MoHFW D.O. letter, Jan 2024, implemented 1 Apr 2025). Row rewritten; "(NLEP: more than one nerve trunk)" removed.

Verify list, outcome:
1. Confirmed in substance: WHO WER 2024 (2023 data) about 1.83 lakh new cases, India about 1.08 lakh (~59%), child
   share ~5 to 6%.
2. Confirmed: national elimination December 2005.
3. Confirmed: NSP 2023 to 2027 aims to interrupt transmission by 2027.
4. Confirmed: Lepers Act repealed 2016; Personal Laws (Amendment) Act 2019.
5. Fixed (see above).
6, 7, 8. Confirmed (WHO 2018; Ridley scale; standard microbiology).
9. Approximate by design; acceptable.
10. Confirmed: SPARSH from 30 January (launched 2017), Nikusth (2016; Nikusth 2.0 2023), LCDC with ASHA and male
    volunteer (DGHS NLEP page). ASHA incentive amounts not stated, left generic.
Still uncertain: none of substance.
