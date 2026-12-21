# Media plan: cx-staging-workup (topic 1 of 4, chapter 900 Uterine Cervix, Perez & Brady 8e, provisional)

One line per level-1 section. 1 picture placed. No active lesson here (the chapter's one lesson is in cx-brachytherapy).

- `h-cx-epi`: none. Burden, HPV biology and WHO targets are numbers and mechanisms; a picture would decorate.
- `h-cx-path`: none placed. A labelled schematic of the nodal stations (paracervical to para-aortic) would help; no CC BY figure found in the time cap. Candidate for an own Decode-style diagram later.
- `h-cx-staging`: none. The FIGO table carries it; an own schematic of stages IB1 to IVA (sagittal and coronal) is a candidate for later.
- `h-cx-staging-traps`: none. Definitions and traps; text carries them.
- `h-cx-workup`: one picture. `b-cx-mri-image`, after `b-cx-mri`: axial T2 MRI of a bulky cervical tumour measured in two dimensions.
- `h-cx-prognosis`: none. A list of factors; a picture would decorate.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| cx-mri-axial-t2-bulky | https://pmc-oa-opendata.s3.amazonaws.com/PMC12651371.1/diagnostics-15-02858-g003.jpg | Axial T2-weighted MRI of locally advanced cervical cancer with lesion measurement (Figure 3) | MRI: Diagnostics (Basel) 2025;15(22):2858, CC BY 4.0, via PMC | 7ed9f5ce24e72625af707ef2582fceec85b502a0c06729dab6699044a4098721 |

## Drafting notes (builder, 19 Dec 2026)

- Source: Perez & Brady 8e, chapter 900 (provisional number; pages {from: 1} until the 8e contents arrive). No block-level pages, figure numbers or quotations; own words from knowledge of the chapter and the guidelines in `source.guidelines`.
- Segments resident and practice only (rad onco brief).
- Coverage checked: HPV biology, WHO 90-70-90, Indian screening trials, WHO 2020 histology, spread, FIGO 2018 (with 2019 IB1 correction), AJCC v9 alignment, MRI, PET-CT, surgical staging (Uterus-11).

## Verify

1. GLOBOCAN 2022 figures: about 660,000 cases and 350,000 deaths worldwide; India about 1.27 lakh cases and 80,000 deaths; "about one in five of world cases"; "close to nine in ten deaths in LMICs".
2. HPV 16 and 18 about 70%; the list of next commonest types (31, 33, 45, 52, 58).
3. Mumbai VIA trial (Shastri, JNCI 2014) mortality reduction about 31%.
4. NP-NCD screening: VIA every five years, ages 30 to 65.
5. WHO single-dose HPV recommendation (2022) for girls 9 to 14; Cervavac licensed 2022.
6. Squamous "about three quarters"; WHO 2020 HPV-independent gastric type is p16-negative.
7. Uterus-11 (Marnitz, JCO 2020): no overall PFS gain from surgical staging.
8. NCCN: PET-CT recommended from IB3 (and considered for smaller tumours).
9. AJCC 9th edition (version 9) cervix aligned with FIGO 2018.
10. Ureter "about 2 cm lateral" to the cervix.
11. Coverage review against licensed Perez 8e ch. 76 (21 Dec 2026). Contradiction fixed: FIGO 2018 bands now use the FIGO wording (IA1 3 mm or less; IA2 more than 3 up to 5 mm; IB1 deeper than 5 mm and 2 cm or less; IB2 more than 2 up to 4 cm; IB3 more than 4 cm; IIA1 4 cm or less) in the table, b-cx-figo-change, q-cx-figo-ia2, c-cx-ia and c-cx-ib. Check against Bhatla 2019 corrigendum.
12. Added q-cx-figo-4cm and c-cx-figo-4cm (exactly 4 cm = IB2).
13. Added h-cx-prognosis, b-cx-prognosis, b-cx-prognosis-pearl, q-cx-prognosis, c-cx-modifiable, c-cx-scc-ag, summary point p-prognosis: size, nodes (number, SUV, supraclavicular), corpus extension, Hb under about 10 g/dL, OTT, histology, SCC-Ag and HPV ctDNA. Check Hb threshold wording and that post-treatment SCC-Ag/ctDNA claims stay qualitative.
14. b-cx-histo: adenoma malignum as the bland gastric-type form linked with Peutz-Jeghers; small cell staging with PET-CT and brain MRI, no PCI.
15. b-cx-workup-clinic and c-cx-cysto: cystoscopy/proctoscopy indications (fistula symptoms, MRI suspicion, IIB+ without MRI); optional baseline SCC-Ag.

## Review (independent reviewer, 19 Dec 2026)

Picture checked: downloaded from S3, sha256 matches, licence CC BY (PMC OA JSON), 705×737, axial T2 MRI with callipers 55.26 × 48.53 mm, no face or brand. Alt changed: dropped "bladder in front" (not clearly identifiable); kept "rectum behind".

1. Fixed: "close to nine in ten deaths in LMICs" not confirmed on the current WHO fact sheets (which now quote 2024 figures); changed to "most deaths". GLOBOCAN 2022 world (about 660,000 / 350,000) and India (about 1.27 lakh / 80,000, about one in five) confirmed from GLOBOCAN 2022.
2. Confirmed: WHO 90-70-90 wording (WHO cervical cancer fact sheet); elimination threshold 4/100,000.
3. Confirmed: Mumbai trial (Shastri, JNCI 2014) biennial VIA, about 31% mortality reduction (ASCO Post coverage; PMC3982783).
4. Confirmed from knowledge, not re-searched: FIGO 2018 table and 2019 IB1 corrigendum, pelvic wall and "lower stage when in doubt" rules, NCCN PET-CT for IB3 and above, Uterus-11 (no overall PFS gain), small cell etoposide-platinum, WHO 2020 gastric type p16-negative, NP-NCD VIA 30 to 65 every 5 years, Cervavac 2022.

## Review 2 (independent reviewer, 21 Dec 2026: the coverage additions)

1. Confirmed: FIGO 2018 bands with included upper limits (q-cx-figo-4cm key IB2 is right); prognostic factors match ch 76 (size inside IIIC from the SEER validation; corpus spread; Hb; OTT; histology argued); adenoma malignum and Peutz-Jeghers; brain spread rare without lung metastases.
2. Fixed (originality): the cystoscopy/proctoscopy sentence in b-cx-workup-clinic listed the book's three indications in near-book wording; rewritten in our own terms. Card c-cx-cysto reworded to match.
