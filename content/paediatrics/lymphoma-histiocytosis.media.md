# Media plan: Lymphoma, histiocytosis and the rarer childhood tumours

- `h-lym-hl`: none. Stage and comparison are tables.
- `h-lym-nhl`: none. Types are a table, with one case. A chest film of a mediastinal mass would help later.
- `h-lym-hist`: none. Criteria are a list, with one algorithm. A skull film with a punched-out lesion would help later.
- `h-lym-other`: none. Three tables.

## Coverage map

- Lymphoma (545): `b-lym-two` to `b-lym-india` (Hodgkin), `b-lym-nhltypes` to `b-lym-case` with stages in `b-lym-nhlstage` (non-Hodgkin)
- Histiocytosis syndromes (556): `b-lym-lchtab` to `b-lym-lchrx` (LCH), `b-lym-hlhwhat` to `b-lym-hlhrx` (HLH)
- Gonadal and germ cell neoplasms (552): `b-lym-gct`, `b-lym-afp`
- Neoplasms of the liver (553): `b-lym-liver`, `b-lym-afp`, `b-lym-sts`
- Complex vascular anomalies (554): `b-lym-vasc`, `b-lym-khe`
- Rare tumours (555): `b-lym-rare`
- Left out: tumour lysis doses (leukaemia-all-aml), node approach (transfusion-spleen-nodes), haemangioma dosing (skin-newborn-birthmarks), macrophage activation syndrome in detail (jia-sle-jdm), brain germ cell tumours (cnstum-child), Rosai-Dorfman and juvenile xanthogranuloma (rare)

## Verify

Confirmed while building:
- HLH-2024 criteria, 5 of 7, all cut-offs, natural killer activity dropped: PMC11619794, read.
- HLH-94 dexamethasone 10, 5, 2.5 mg/m2 steps and etoposide 150 mg/m2 twice weekly for 2 weeks, then weekly: PMC10890189; same doses in children: PMC13303199.
- Kala-azar as a cause of HLH and harm from etoposide before diagnosis: PMC13831163. Scrub typhus, Leishmania and other treatable triggers in children: PMC10433411.
- LCH-III: prednisolone 40 mg/m2 and weekly 6 mg/m2 dose, mercaptopurine 50 mg/m2, 12 months: PMC10958846 (its table prints VCR for vinblastine). LCH groups and trial result agree with our reviewed note content/radiation-oncology/pedrare-lch-endocrine-skin.
- Sirolimus 0.8 mg/m2 twice daily: PMC13640366, PMC13263245. Troughs 10 to 15 with active clotting disorder and steroid, 5 to 8 without: PMC13893809.
- Sodium thiosulfate 20 and 15 g/m2 by weight, over 15 minutes, 6 hours after cisplatin: PMC12778002; range 10 to 20 g/m2: PMC12109907.
- InPOG-HL-15-01 results, rituximab trial (82% to 94%), staging, SIOPEL 3 and 6, AFP by age, germ cell rules: agree with our reviewed notes pedlym-hl-response-trials, pedlym-nhl-radiation and pedrare-liver-gi-gct (content/radiation-oncology).
- Fluid 2.5 to 3 L/m2/day: DOSES.md neighbour leukaemia-all-aml.

Reviewer (26 Dec 2026):
- Corrected: LCH prednisolone "40 mg/m2/day for 6 weeks" to 4 weeks, then tapered over 2 weeks; pulses are one vinblastine and 5 days of prednisolone every 3 weeks (PMC4557042, PMC4034643, European LCH clinical practice recommendations).
- Corrected: LCH mercaptopurine from the first day to the pulse (continuation) phase (same European document, account of the LCH trials). The phase it starts in LCH-III itself was not read in the trial paper.
- Added: LCH doses by weight under 10 kg, vinblastine 0.2 mg/kg, prednisolone 1.3 mg/kg/day, mercaptopurine 1.7 mg/kg/day (European document, section 3.4.1).
- Added: etoposide 5 mg/kg under 10 kg as an option (protocol NCT02385110 on ClinicalTrials.gov, which restates standard dosing). Weekly to week 8: PMC5785801.
- Corrected: HLH algorithm sent a stable child with kala-azar to dexamethasone and perhaps etoposide after 24 to 48 hours. Now up to a week for kala-azar (working rule, UNCHECKED).
- Added: stages of non-Hodgkin lymphoma (`b-lym-nhlstage`, agrees with pedlym-nhl-radiation), nodular sclerosis, Birbeck granules and old names of LCH, PRETEXT.
- Confirmed: sodium thiosulfate 10, 15 and 20 g/m2 by weight (FDA label 2023). InPOG-HL-15-01: early 94%, 40% had radiation; advanced 81.1% and 90.8% (abstracts). Dexamethasone steps: PMC5785801. No platelets in Kasabach-Merritt unless bleeding: PMC12715115. Fluid agrees with leukaemia-all-aml.
- UNCHECKED: no maximum dose of vinblastine, prednisolone, dexamethasone or etoposide in LCH and HLH was found (guidelines opened give none), so none is stated.
- UNCHECKED: sacrococcygeal teratoma more often malignant after 2 months of age; AFP follow-up for 3 years (standard teaching).

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Vinblastine 6 mg/m2 and prednisolone to 40 mg/m2/day: LCH-IV plan, in the SIOP Europe application to WHO, 2023. No limit in mg found in it, nor for the HLH drugs, so none is stated.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-hodgkin-mixed-cellularity | in library | Classical Hodgkin lymphoma, mixed cellularity: H&E, PAX5, EBER, CD30 and CD15 (Figure 1) | Histology: Cancers (Basel) 2021;13(17):4366, CC BY 4.0, via PMC | 189da33e93c0186c0ddd59afd89c8d4d48dd3ffa0dffa942c6c0b6c88ad66c73 | after `b-lym-hlwhat`: Why a whole node, not a needle sample, is needed |
| paed-tcell-mediastinal-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13539339.1/cureus-0018-00000113920-i02.webp | Chest CT: mediastinal mass, bronchial compression and pericardial effusion in T-ALL (Figure 2) | Scan: Cureus 2026;18(8):e113920, CC BY 4.0, via PMC | 39f9fe7e0afedb35e10d5b6257bd4c65782a05a123b6bb07132ccbc380b17855 | after `b-lym-chest`: Shows the airway and heart at risk from a chest mass |
| paed-burkitt-intussusception | https://pmc-oa-opendata.s3.amazonaws.com/PMC12590034.1/gr1.jpg | Ultrasound target sign: ileocolic intussusception led by Burkitt lymphoma (Figure 1) | Ultrasound: Int J Surg Case Rep 2025;136:112088, CC BY 4.0, via PMC | 679d1717057cec3918b60e333f20c5c5b1451a624bf78a75f1bb2e8e0eb9fff6 | after `b-lym-case`: A target sign at the wrong age needs a search for lymphoma |
| paed-lch-skull-ct-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC10643349.1/381_2023_6108_Fig1_HTML.jpg | CT and MRI of Langerhans cell histiocytosis of the left parietal bone (Figure 1) | Scan: Childs Nerv Syst 2023;39(11):3057-64, CC BY 4.0, via PMC | 7e589d1adfabb81d3187adcf526fbca1bca9a4d5365b6a72d1eb061ea72a7a33 | after `b-lym-lchtab`: A tender skull lump with a hole in the bone |
