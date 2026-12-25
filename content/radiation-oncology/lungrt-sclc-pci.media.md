# Media plan: lungrt-sclc-pci (topic 3 of 3, chapter 57 Lung Cancer, Perez & Brady 8e)

Coverage map: see lungrt-early-sbrt.media.md (one map for the whole chapter).

One line per level-1 section. 1 picture placed.

- `h-lsc-ls`: none. The trials table carries it. Wanted later: a CC BY LS-SCLC involved-field plan.
- `h-lsc-pci`: `b-lsc-hapci-image`, hippocampal-avoidance PCI 25 Gy in 10 dose distributions (Front Oncol 2026, Figure 1).
- `h-lsc-es`: none. Trial results only.
- `h-lsc-pall`: none placed. Wanted later: a CC BY CT of SVC obstruction with collaterals, and an endobronchial brachytherapy catheter film.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| ha-pci-dose-distribution | https://pmc-oa-opendata.s3.amazonaws.com/PMC13050688.1/fonc-16-1790929-g001.jpg | Hippocampal-avoidance PCI dose distributions with two planning techniques (Figure 1) | Plan: Front Oncol 2026;16:1790929, CC BY 4.0, via PMC | 108dfea98e6d5cf20dac17a94cc7c50d8e0476c5695e16f86ce5375dc58c4d26 |

Licence checked in PMC13050688.1.json: license_code "CC BY". 757 x 447 px (long side over 640). The paper's prescription is 25 Gy in 10; no product names visible in the image.

## Drafting notes (builder, 21 Dec 2026)

- Source: Perez & Brady 8e chapter 57 (PDF pages 3577-3623), own words; ADRIATIC and later data from outside the chapter.
- Coverage checked: SCLC epidemiology, VA staging, paraneoplastic syndromes, early-stage surgery/SBRT, Pignon/Warde meta-analyses, JCOG 9104, early-timing meta-analyses, Turrisi INT 0096, CONVERT, CALGB 30610, Choi phase I (not written up), Grønberg, SWOG pre/post-induction volume, ADRIATIC, PCI meta-analysis, Le Péchoux, EORTC ES PCI, Takahashi, MAVERICK, memantine, NRG CC001, PREMER, NVALT-16, NRG CC003, IMpower133, CASPIAN, Jeremic, CREST, RTOG 0937, RAPTOR, palliative thoracic RT (ASTRO 2018), endobronchial brachytherapy, SVC obstruction.

## Verify

1. Thoracic RT survival gain about 5% (Pignon 1992 meta-analysis: 5.4% at 3 years).
2. JCOG 9104 median survival 27.2 vs 19.7 months.
3. Turrisi: 5-year OS 26% vs 16%; grade 3 oesophagitis 27% vs 11% (chapter says 26% vs 11%).
4. CONVERT: 547 patients, 2-year OS 56% vs 51%.
5. CALGB 30610: median OS 28.5 vs 30.1 months (JCO 2023).
6. Grønberg 2021: 2-year OS for 60 Gy vs 45 Gy BID (published abstract about 74% vs 48%; the Perez chapter prints 66% vs 39%; we left the figures out).
7. ADRIATIC: median OS 55.9 vs 33.4 months; durvalumab up to 24 months.
8. Aupérin 1999: brain metastases 59% to 33%, 3-year OS 15.3% to 20.7%.
9. Le Péchoux 2009: 2-year OS 42% (25 Gy) vs 37% (36 Gy).
10. Slotman 2007: symptomatic brain metastases 14.6% vs 40.4%, 1-year OS 27.1% vs 13.3%.
11. Takahashi 2017: median OS 11.6 vs 13.7 months.
12. PCI exclusions (pT1-2aN0 resected, poor PS, cognitive impairment, age over about 70 caution) per NCCN.
13. RTOG 0933 hippocampal limits (max 16 Gy, D100% 9 Gy).
14. PREMER, NVALT-16 and NRG CC003 results as summarised. CC003 updated to the final report (JCO 2025;43:3516, doi 10.1200/JCO-25-00221) in the 22 Dec consistency pass: primary end point 25.5 vs 30.0%, P = .28; any-test failure HR 0.78; 12-month intracranial relapse 14.7 vs 14.8%; OS HR 0.88.
15. CREST: 495 patients, 1-year OS 33% vs 28%, 2-year OS 13% vs 3%.
16. ASTRO 2018 palliative schedules and concurrent chemotherapy for ECOG 0-2, life expectancy over 3 months.

## Reviewer checks (independent reviewer, 21 Dec 2026)

- Added b-lsc-oligo (oligometastatic and oligoprogressive NSCLC), a chapter sub-heading no topic covered; heading renamed to "Palliative and oligometastatic radiation, SVC obstruction". Figures from the publications: Gomez JCO 2019 PFS 14.2 vs 4.4 months, OS 41.2 vs 17.0 months (the chapter prints a PFS of 42.2 months, which is the OS figure misplaced); SABR-COMET 5-year OS 42.3% vs 17.7% (Palma JCO 2020); CURB NSCLC PFS 10.0 vs 2.2 months (Tsai Lancet 2024, matches chapter); SINDAS OS gain (Wang JCO 2023). Card c-lsc-oligo added.
- Turrisi oesophagitis 27% vs 11% (NEJM 1999; chapter prints 26%). Grønberg figures left out (published abstract and chapter differ). Le Péchoux 2-year OS 42% vs 37% (chapter 36%): we say only "worse survival".
- Slotman 2007, Takahashi 2017, Aupérin 1999, CREST, ADRIATIC (55.9 vs 33.4 months), RTOG 0933 limits confirmed.
- Picture: sha256 matches, CC BY, 757 x 447; hippocampi outlined, no identifiable face.
- Originality: no copied sentences or tables.
