# Media plan: hb-sickle-cell (topic 1 of 2, Harrison's 21e ch. 98)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, a peripheral smear from an open-access case report (CC BY 4.0, licence checked in the PMC open-data JSON). No
video. The chapter's one active lesson is here (`b-hbs-lesson`, a pain crisis that becomes acute chest syndrome).

- `h-hbs-basics`: none. Chain structure and the gamma-to-beta switch are taught by text and a table; an HPLC trace
  would add little without labels.
- `h-hbs-disease`: one picture. `b-hbs-smear-image`, after `b-hbs-clinical`: sickled red cells on a Wright-Giemsa
  smear in HbSS. Teaches what a sickle cell looks like and that sickle cells on a smear mean disease, not trait.
  The source image is a photograph of a screen, slightly soft; a sharper smear can replace it later.
- `h-hbs-crises`: the active lesson. A table and a step-by-step case teach the crises; a chest X-ray of acute chest
  syndrome was not found under CC BY in the time cap.
- `h-hbs-longterm`: none. Hydroxyurea and prevention are actions and doses.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| sickle-cell-smear-hbss | https://pmc-oa-opendata.s3.amazonaws.com/PMC13349365.1/cureus-0018-00000110547-i01.jpg | Peripheral blood smear with sickled red cells in sickle cell disease (Figure 1) | Smear: Cureus 2026;18(6):e110547, CC BY 4.0, via PMC | 469e599c36b991e55f775abfbf73d1bf9c992a66883b57d89d1e4a32a0c99a02 |

Not used by another note (grep of content/medicine for the sha256, 15 Dec 2026). 750 x 402 px.

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 98; `source.pages` 754 to 765. No block-level pages, figure numbers or quotations.
- Scope: haemoglobin structure, classification and tests, then sickle cell disease. Thalassaemias, HbE, HbC,
  unstable and altered-affinity variants and methaemoglobinaemia are in `hb-thalassaemia`. G6PD and the haemolysis
  work-up are in `haemolysis-approach-inherited`; iron deficiency in `ida-iron-deficiency`.
- Tuning: 4 sections, 34 blocks, 7 questions (2, 1, 2, 2 per section), 18 cards (4, 5, 5, 4), 1 picture, 1 lesson
  (5 steps, 5 minutes). Warm-up: `q-hbs-hplc`, `q-hbs-hu`.

## Verify

1. National Sickle Cell Anaemia Elimination Mission: launched 1 July 2023 at Shahdol (MP); 2047 goal; 7 crore people
   aged 0 to 40; 17 states; free hydroxyurea through Ayushman Arogya Mandirs.
2. Tribal carrier rates "1 to over 30%"; list of high-burden states; Arab-Indian haplotype and high HbF.
3. Hydroxyurea: from 9 months for all HbSS and HbS/beta0 (NHLBI 2014); start 15 mg/kg in adults (some start
   lower, NHLBI says 15 mg/kg, 5 to 10 in CKD); increase 5 mg/kg every 8 weeks; maximum 35 mg/kg; neutrophils above
   2,000/mm3 and platelets above 80,000/mm3. Indian fixed low dose about 10 mg/kg (Jain et al., Indian studies).
4. TCD 200 cm/s threshold and "about 90%" reduction (STOP 1998: 92%); yearly age 2 to 16.
5. Penicillin to at least 5 years; incentive spirometry every 2 hours; pethidine avoided.
6. Exchange transfusion target HbS below 30%; simple transfusion ceiling 10 to 11 g/dL (ASH 2020 transfusion
   guideline wording).
7. Crizanlizumab confirmatory STAND trial negative and EMA licence revoked 2023; voxelotor withdrawn worldwide
   September 2024; exa-cel and lovo-cel FDA approval December 2023.
8. Matched sibling HSCT event-free survival "over 90%" in children.
9. Hydroxyurea "roughly halves" pain crises and acute chest syndrome (MSH 1995); survival benefit.

### Reviewer check (15 Dec 2026)

- Confirmed: Mission launched 1 July 2023 at Shahdol, 2047 goal, 7 crore aged 0 to 40, 17 states; Colah RB et al., IJMR 2015 is a real paper.
- Fixed: hydroxyurea starting dose is 20 mg/kg/day in infants and children, 15 in adults, 5 to 10 in CKD (NHLBI 2014, via ASH hydroxyurea guide); +5 mg/kg every 8 weeks to 35 mg/kg; ANC 2,000/µL (1,250 in young children with low baseline), platelets 80,000.
- Fixed: adult indication wording is "severe or recurrent" acute chest syndrome (NHLBI), also in the lesson reveal.
- Confirmed: STOP 1998 (92%), TCD yearly 2 to 16, fever 38.5 °C, penicillin to 5 years, exchange to HbS under 30%, ASH 2020 Rh C/E and K matching; crizanlizumab STAND/EMA 2023; voxelotor withdrawn September 2024; exa-cel and lovo-cel FDA 8 December 2023.
- Source list now names ASH 2019/2020 guidelines.
