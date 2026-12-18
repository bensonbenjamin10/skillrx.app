# Media plan: COVID-19 (Harrison's 21e ch. 199, topic 2 of 2)

One line per level-1 section: the media it carries, or none and why. 1 picture placed, no video, 1 active lesson
(the chapter's only one).

- `h-cov-virus`: none. A spike-and-ACE2 cartoon would restate one sentence; a virion micrograph is decorative.
- `h-cov-clinical`: one picture. After `b-cov-ct`: `b-cov-ct-image`, four axial CT slices with bilateral,
  peripheral, lower-lobe ground-glass opacities (blue circles) and faint septal thickening (red arrows). Teaches
  the typical CT pattern. The patient had persistent symptoms after COVID-19 (a lymphoma case report); the caption
  says so and claims nothing more.
- `h-cov-treat`: the active lesson `b-cov-lesson` (one high-risk patient from day 2 to day 9: antiviral early,
  the ritonavir-statin interaction, dexamethasone when hypoxic, then tocilizumab or baricitinib). Matching the
  drug to the phase is a decision skill, better done than read.
- `h-cov-prevent`: none. Vaccine vials would be decorative (and carry brand names); long COVID has no sign to show.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| covid-ct-peripheral-ggo | https://pmc-oa-opendata.s3.amazonaws.com/PMC12510798.1/cureus-0017-00000091885-i02.jpg | COVID-19: bilateral peripheral ground-glass opacities on chest CT (Figure 2) | Scan: Cureus 2025;17(9):e91885, CC BY 4.0, via PMC | 16d886fdffe3fac023299e1980042876b336530cb290e7bf8b4aedba363b6f51 |

750 x 592 px, licence_code "CC BY" in the PMC open-data JSON. No faces or brand names. Not used by any other note
(sha256 grep of content/medicine/*.json).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 199, `source.pages` 1504 to 1514 (whole chapter). No block-level page refs, no figure
  numbers from the book, no quotations.
- Cross-references: the antibiotics trap points to the community-acquired pneumonia notes in prose.
- Tuning: 4 sections, 40 blocks, 8 questions (1, 3, 2, 2 per section), 17 cards, 1 picture, 1 active lesson.

## Verify

1. WHO Therapeutics and COVID-19 living guideline, latest (2025) version: nirmatrelvir-ritonavir for non-severe
   illness at high risk (strong) and moderate risk (conditional); molnupiravir and remdesivir only for the highest
   risk when nirmatrelvir-ritonavir cannot be used; remdesivir conditional in severe (not critical) disease;
   IL-6 receptor blockers or baricitinib with steroids in severe and critical; against ivermectin, HCQ,
   convalescent plasma, lopinavir-ritonavir, colchicine, fluvoxamine, casirivimab-imdevimab and sotrovimab.
2. WHO severity: severe = SpO2 under 90% on room air, RR over 30, or severe distress; critical = ARDS, sepsis,
   shock, or life-sustaining therapy.
3. India AIIMS/ICMR/JMG guidance (revised January 2023): moderate = RR 24 or more or SpO2 90 to 93%; severe = RR over
   30 or SpO2 under 90%; remdesivir within 10 days for moderate to severe; molnupiravir not included (2022).
4. Nirmatrelvir-ritonavir: 300/100 mg twice daily for 5 days; 150/100 mg at eGFR 30 to 60; current advice below 30.
   Interaction list (simvastatin, atorvastatin hold; rifampicin, carbamazepine, amiodarone contraindicated).
5. Remdesivir outpatient 3-day course within 7 days (PINETREE); molnupiravir not in pregnancy, contraception advice.
6. Tocilizumab 8 mg/kg single dose (max 800 mg); baricitinib 4 mg daily.
7. Omicron incubation about 3 days; infectious from 1 to 2 days before to about 5 days after symptom onset.
8. COVID-associated mucormycosis 2021: "tens of thousands" of cases; Patel et al. EID 2021 citation.
9. India vaccination start 16 January 2021; over 220 crore doses; ZyCoV-D first DNA vaccine; iNCOVACC intranasal.
10. WHO SAGE roadmap: revaccination 6 or 12 months after last dose for high-priority groups.
11. TTS timing 4 to 28 days; treatment IVIG plus non-heparin anticoagulant.
12. WHO post COVID-19 condition definition (3 months from onset, at least 2 months' duration).

## Review (reviewer agent, 15 Dec 2026)

Fixes made in the JSON:
- "the strains of 2024 to 2026 descend from Omicron JN.1" corrected: most do, but BA.3.2 (a BA.3 offshoot, not
  JN.1) reached about 30% of sequences in some European countries Nov 2025 to Jan 2026 (CDC MMWR 2026;75(10)).
- Patel et al. EID 2021 reference given its real title ("Multicenter epidemiologic study of coronavirus
  disease-associated mucormycosis, India").

Verify list outcome:
1. WHO living guideline (v14, Nov 2023, via BMJ): nirmatrelvir-ritonavir for high and moderate risk; molnupiravir
   and remdesivir for high risk only; against ivermectin, HCQ, plasma, lopinavir, colchicine, fluvoxamine, old
   monoclonals; IL-6 blockers or baricitinib with steroids in severe/critical. Confirmed. A newer version (Aug 2025,
   published 29 Sep 2025) exists; its PDF could not be retrieved here. STILL UNCERTAIN whether it changed any of
   these; content head may wish to check.
2. WHO severity definitions confirmed.
3. AIIMS/ICMR/JMG January 2023 bands (moderate RR 24+ or SpO2 90 to 93%; severe RR >30 or SpO2 <90%), remdesivir
   within 10 days, molnupiravir not added (Jan 2022): confirmed.
4. Nirmatrelvir-ritonavir dosing and interactions: confirmed (eGFR <30 not mentioned in the note; fine).
5. PINETREE 3-day remdesivir within 7 days; molnupiravir not in pregnancy: confirmed.
6. Tocilizumab 8 mg/kg (max 800 mg); baricitinib 4 mg daily: confirmed.
7. Omicron incubation about 3 days; infectious window: confirmed (CDC).
8. CAM: over 45,000 cases reported by mid-2021 (MoHFW), so "tens of thousands" stands.
9. Vaccination start 16 January 2021; over 220 crore doses (July 2022); ZyCoV-D; iNCOVACC: confirmed.
10. SAGE roadmap revaccination 6 or 12 months for highest priority: confirmed.
11. TTS 4 to 28 days; IVIG plus non-heparin anticoagulant: confirmed.
12. WHO post COVID-19 condition (Delphi 2021): confirmed.
Consistency: amphotericin 5 mg/kg/day, debridement, isavuconazole/posaconazole step-down match
mucor-mucormycosis; "antibiotics only for clear bacterial pneumonia" matches community-acquired-pneumonia.
