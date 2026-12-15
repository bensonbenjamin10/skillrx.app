# Media plan: haemolysis-microangiopathic-acquired (topic 3 of 3, Harrison's 21e ch. 100)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed, both peripheral smears from open-access case reports (CC BY 4.0, licence checked in the PMC open-data JSON),
and the chapter's one active lesson (`b-hma-lesson`, suspected TTP from the emergency room to the first plasma
exchange: sort, pick, pick, reveal; 5 minutes; closes its section, followed only by `q-hma-stec`).

- `h-hma-maha`: one picture. `b-hma-schisto-image`, after `b-hma-schisto`: schistocytes and helmet cells (red arrows)
  in two fields. Teaches the fragment shape that defines MAHA; the caption notes the cause was cancer, not TTP, so the
  film names the mechanism, not the disease. Phone-camera photomicrograph, adequate but not crisp; replace if a
  sharper CC BY film is found.
- `h-hma-ttp`: none, plus the lesson. TTP and HUS look the same as MAHA on the film (picture above); the PLASMIC table
  and the comparison table carry the rest. A purpura photo would be decorative.
- `h-hma-infection`: one picture. `b-hma-clostridium-image`, after `b-hma-clostridium`: Clostridium perfringens sepsis
  film with a spherocyte, ghost cells, membrane debris and boxcar bacilli. Teaches how a toxin haemolysis differs from
  fragmentation (no schistocytes, few intact cells). Malaria films are in the malaria notes and not repeated.
- `h-hma-toxic`: none. A Kayser-Fleischer ring or a viper photo belongs to the Wilson and snakebite notes; here the
  teaching is the clue pattern, which text and the trap carry.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| maha-schistocyte-smear | https://pmc-oa-opendata.s3.amazonaws.com/PMC13625601.1/cureus-0018-00000115520-i01.webp | Peripheral blood smear showing schistocytes, including helmet cells (Figure 1) | Smear: Cureus 2026;18(8):e115520, CC BY 4.0, via PMC | da6846d040e461cfaf30a1c12d99d98b487e0fa786824e6a4ecbf456710f03a7 |
| clostridium-ghost-cell-smear | https://pmc-oa-opendata.s3.amazonaws.com/PMC7703123.1/autopsy-10-3-e2020185-gf03.jpg | Peripheral blood smear in Clostridium perfringens sepsis with ghost cells and bacilli (Figure 3) | Smear: Autops Case Rep 2020;10(3):e2020185, CC BY 4.0, via PMC | 611bdada10d4837c67c51ff31d85589f596b0d8e0856670186122da3394ca710 |

Neither file is used by another note (grep of content/medicine for both sha256 values, 15 Dec 2026).

## Drafting notes (author, 15 Dec 2026)

- Added by the finishing builder: topics 1 and 2 did not cover the chapter's mechanical, infective and toxic
  (acquired non-immune) causes. Source: Harrison's 21e, chapter 100; `source.pages` 776 to 790. TTP and HUS are taught
  at the depth the haemolysis chapter needs (recognise, separate from DIC, start treatment); the platelet chapter may
  go deeper later without contradiction.
- Tuning: 4 sections, 38 blocks, 8 questions (2 per section), 17 cards (5, 5, 3, 4), 2 pictures, 1 lesson (4 steps,
  5 minutes). Warm-up: `q-hma-dic`, `q-hma-padh`. Aliases avoid the printed chapter title.

## Verify

1. Schistocyte threshold "above about 1%" (ICSH 2012 and 2021 recommendations).
2. PLASMIC score items and cut-offs (platelets <30, retic >2.5% / undetectable haptoglobin / indirect bilirubin
   >2 mg/dL, MCV <90, INR <1.5, creatinine <2.0; 6 to 7 high).
3. ISTH 2020 TTP guidance: plasma exchange with steroids, rituximab, caplacizumab (conditional); sample for ADAMTS13
   before exchange; stopping daily exchange when platelets are above about 150 × 10⁹/L for two days (wording varies by
   centre).
4. Platelet transfusion in TTP: harm evidence is observational; "life-threatening bleeding" exception.
5. Recombinant ADAMTS13 for congenital TTP (FDA 2023) as "where available".
6. STEC HUS: antibiotics and antimotility drugs avoided; under-5 predominance.
7. India: anti-factor H antibody in about half of Indian paediatric aHUS (Sinha 2014) and the ISPN 2019 consensus
   treatment (plasma exchange plus immunosuppression); historical Shigella dysenteriae 1 HUS outbreaks in India.
8. PADH: onset 1 to 3 weeks after artesunate; follow-up haemoglobin on days 7, 14 and 28 (WHO wording).
9. Blackwater fever: link to quinine and G6PD as written.
10. Clostridium perfringens: penicillin plus clindamycin; "haematocrit lower than the haemoglobin suggests" (MCHC
    artefact).
11. Snakebite: 20WBCT as the ASV indication in the MoHFW protocol; polyvalent ASV covers the big four; NAP-SE 2024
    target of halving deaths by 2030; ASV does not reverse established AKI.
12. Wilson disease: low ALP relative to bilirubin as a clue (ALP:bilirubin ratio below 4 in published criteria).
13. Spur cell anaemia in advanced liver disease as a poor-prognosis sign.

## Review (reviewer agent, 15 Dec 2026)

- Confirmed: ICSH schistocyte threshold about 1%; PLASMIC items and cut-offs; ISTH 2020 TTP guidance (TPE plus
  steroids, rituximab and caplacizumab conditional); recombinant ADAMTS13 (FDA 2023); KDIGO 2017 aHUS (C5 inhibitors);
  Bagga 2019 Pediatr Nephrol 34:1465 and Sinha 2014 Kidney Int 85:1151; PADH 1 to 3 weeks (WHO note 2013); NAP-SE 2024
  goal; Wilson ALP:bilirubin ratio; Clostridium penicillin plus clindamycin.
- Fixed: PADH follow-up changed to "weekly for four weeks" to match `malaria-severe` (WHO advises follow-up over 4
  weeks).
- Uncertain: stopping daily exchange at platelets above 150 for two days is practice-based (wording varies by centre).
