# Media plan: qa-tg142-fmea-checks (topic 3 of 3, chapter 13 Quality Assurance and Error Avoidance in Radiation Therapy, Perez & Brady 8e)

## Coverage map (chapter 13 sub-headings → this topic)

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Specific QA tools to reduce error | h-qm-machine, h-qm-patient |
| Quality assurance of physical dosimetry (TG reports, MPPG 8 monthly output 2%, TG-219 secondary calculation, MPPG 5 TPS commissioning) | b-qm-why, b-qm-142-table, b-qm-later, b-qm-calib, b-qm-msc |
| Peer review: physicist plan and chart review (TG-275, MPPG 11.a) | h-qm-review (b-qm-checks, b-qm-chartcheck) |
| Chart rounds | b-qm-rounds |
| Limitations of peer review (detection rates, prospective review, compliance with major vs minor changes, contouring rounds, CB-CHOP, standardised presentation) | b-qm-prospective, b-qm-cbchop |
| Hazard and risk analysis; prospective risk analysis (TG-100, process map, FMEA, scoring, streamlined FMEA) | h-qm-fmea |
| Artificial intelligence as a quality and safety tool | b-qm-ai |
| India (task focus; not in the 8e chapter) | h-qm-india |

Added beyond the chapter (task focus): TG-142 tolerances table, TG-218 IMRT QA limits, in vivo/EPID dosimetry, external audit, FMEA active lesson, AERB framework, Mayapuri.

## Media by section

- `h-qm-machine`: none placed. Wanted: a picket fence MLC film or EPID image (CC BY). Candidates checked 22 Dec: PMC12744919 fig 1 (scanned picket fence film, CC BY) rejected, 400 px long side; PMC12574430 fig 1 (automated picket fence analysis, CC BY, 720 px) rejected, analysis overlay and axes in pixels teach poorly. Retry later.
- `h-qm-patient`: none. Wanted later: a gamma map from an IMRT QA array (CC BY).
- `h-qm-fmea`: the active lesson (b-qm-lesson) carries it. Process-map figures exist (PMC8605584, Co-60 TBI FMEA, CC BY to check) but teach little at phone size; wanted instead: our own drawn process map with FMEA scores.
- `h-qm-review`: none. Table and mnemonic.
- `h-qm-india`: none.

## Verify

1. TG-142 tolerances: daily output 3%, monthly 2%, annual calibration 1%; daily lasers 2 mm (1 mm SRS/SBRT); daily imaging positioning and imaging-treatment coincidence 2 mm (1 mm SRS/SBRT); monthly light-radiation 2 mm or 1% per side, angle indicators 1°, profile constancy 1%; annual rotation isocentres 1 mm, radiation-mechanical isocentre coincidence 2 mm (1 mm SRS), beam quality 1%. Check against Klein 2009 Tables I-VI.
2. MPPG 8.b (Krauss 2023) monthly output within 2% (chapter); TG-198 (Hanley 2021) as implementation guide.
3. Machine-specific reports: TG-148 tomotherapy, TG-135 robotic radiosurgery, TG-179 CT-based IGRT, TG-224 proton machine QA.
4. IAEA/WHO postal TLD audit since 1969; acceptance about 5%; IROC Houston remote audit.
5. TG-218: 3%/2 mm, 10% threshold, absolute dose, global normalisation; tolerance 95%, action 90%.
6. TG-100 scale anchors in b-qm-scales (occurrence about under 1 in 1,000 for 1-3; detectability anchors) are approximate summaries; check against TG-100 Table II.
7. TG-100 IMRT example: top failure modes mostly human/process (training, standardisation, communication).
8. TG-275 weekly check at least every five fractions; MPPG 11.a scope (external beam and brachytherapy).
9. Peer review: prospective review more suggestions and more implementation (Shiue 2024, Tchelebi 2023, Rouette 2017); major changes less often adopted (Walburn 2019); contouring rounds (Cox 2015); CB-CHOP (Dean 2017).
10. AERB: type approval, layout approval, procurement permission, licence, RSO; e-LORA; AERB/RF-MED/SC-1 (Rev. 1) 2011. Check the exact sequence and whether procurement permission is separate for linacs.
11. BARC: SSDL and the postal TLD dose audit for teletherapy (the division running it today: check).
12. Mayapuri 2010: Gammacell research irradiator from Delhi University; one death; number of injured (left as "several").
13. The 8e text and newer sources: the chapter cites MPPG 8 (2023 8.b) and TG-275, all current; no conflict found.

## Reviewer checks (independent reviewer, 22 Dec 2026)

- Item 1, TG-142 tolerances: table matches Klein 2009 (daily output 3%, lasers and imaging 2 mm/1 mm SRS-SBRT; monthly output
  2%, profile 1%, light-radiation 2 mm or 1%, angles 1°; annual TG-51 1%, beam quality 1%, rotation isocentres 1 mm,
  radiation-mechanical isocentre 2 mm/1 mm SRS; weekly picket fence visual). Confirmed.
- Item 6, TG-100 scales: b-qm-scales was wrong on detectability (9-10 is about 20% or more missed, not "very likely to reach
  the patient") and loose on occurrence. Rewritten to TG-100 Table II values (O: 1 = 0.01% ... 8 < 2%, 9 < 5%, 10 > 5%;
  D: 1 = 0.01% ... 7 = 10%, 8 = 15%, 9 = 20%, 10 > 20% undetected).
- Item 5 TG-218, item 2 MPPG 8 (chapter: monthly output to 2%), item 8 TG-275/MPPG 11.a, item 9 peer review (Walburn 2019,
  Cox 2015, Dean 2017 CB-CHOP, Rouette 2017): match the chapter and its references.
- Item 10, AERB sequence (AERB talk "Regulatory requirements and guidelines for new radiotherapy facility", e-LORA): type
  approved or NOC unit, layout approval, RSO approval (needed before procurement permission), procurement permission,
  AERB permission to commission before first beam, survey and QA, licence for operation, then patients. b-qm-aerb and
  c-qm-aerbsteps rewritten to this order.
- Item 11, BARC postal TLD audit: not re-verified online in this pass (kept as general statement, division not named).
- Item 12, Mayapuri: one death; injured kept as "several".
- Originality: b-qm-rounds used the book's chart-round team examples; replaced with our own.
