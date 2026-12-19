# Media plan: haemolysis-approach-inherited (topic 1 of 3, Harrison's 21e ch. 100)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed, both peripheral smears from open-access case reports (CC BY 4.0, licence checked in the PMC open-data JSON). No
video. No active lesson here: the chapter's one lesson is in `haemolysis-microangiopathic-acquired` (TTP).

- `h-hai-recognise`: none. The extravascular and intravascular split is a table; a photo of jaundice or urine would
  add little to it.
- `h-hai-labs`: one picture. `b-hai-sphero-image`, after the smear table: a spherocyte (arrow) beside normal red cells.
  Teaches the shape the table names (small, dense, no central pallor); the caption says the film is from an immune
  spherocytosis, which is why the DAT comes next.
- `h-hai-hs`: none. The spherocyte is already shown one section earlier; an EMA flow plot would teach less than the
  sentence.
- `h-hai-g6pd`: one picture. `b-hai-g6pd-image`, after the trigger table: bite cells and a blister cell with an
  enlarged inset. Teaches what oxidant injury looks like on a routine film; the caption says Heinz bodies need a
  supravital stain.
- `h-hai-pk`: none. PK deficiency has no specific smear; basophilic stippling is named only in passing.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| haemolysis-spherocyte-smear | https://pmc-oa-opendata.s3.amazonaws.com/PMC12952209.1/j_biol-2025-1286_fig_001.jpg | Peripheral blood smear showing spherocytes (Figure 1) | Smear: Open Life Sci 2026;21(1):20251286, CC BY 4.0, via PMC | 7722d9ca6b5ca4e2c00910866e8f52170b5519698580bfb6185819d64c900cfc |
| g6pd-bite-blister-cell-smear | https://pmc-oa-opendata.s3.amazonaws.com/PMC13863430.1/cureus-0018-00000119528-i01.webp | Peripheral blood smear in G6PD deficiency with bite and blister cells (Figure 1) | Smear: Cureus 2026;18(11):e119528, CC BY 4.0, via PMC | 802804adadc97617cd76da58ef03434e591ef87794bac739bd3fc88ca521a79d |

Neither file is used by another note (grep of content/medicine for both sha256 values, 15 Dec 2026).

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 100; `source.pages` is the whole chapter, 776 to 790. No block-level pages, figure
  numbers or quotations. Haemoglobin disorders are left to ch. 98 (named in `b-hai-india-hb`).
- Scope: topic 1 of 3. Immune haemolysis, drug and transfusion haemolysis and PNH are in `haemolysis-immune-pnh`;
  microangiopathic, infective and toxic causes in `haemolysis-microangiopathic-acquired`. The algorithm here names
  them only as exits.
- Tuning: 5 sections, 47 blocks, 10 questions (2, 2, 2, 3, 1 per section), 20 cards (4, 4, 5, 5, 2), 2 pictures.
  Warm-up: `q-hai-haptoglobin`, `q-hai-g6pd-test`.

## Verify

1. Marrow compensation "up to about six to eight times" normal output.
2. Aplastic crisis: erythroid arrest "a week or two"; HS red cell survival "15 to 20 days" as written in the crisis list.
3. HS: autosomal dominant in about three quarters; ankyrin the commonest defect; MCHC "often above 35 to 36 g/dL".
4. EMA binding test as the preferred confirmatory test (BSH HS guideline wording).
5. Splenectomy timing "after about 6 years" and vaccines "at least two weeks before"; partial splenectomy in younger
   children.
6. Hereditary stomatocytosis: thrombosis risk after splenectomy.
7. G6PD: episode starts one to three days after the trigger; repeat the assay "about two to three months" after
   haemolysis; COVID-19 and high-dose vitamin C in the trigger table.
8. NCVBDC primaquine regimens: 0.25 mg/kg for 14 days (vivax/ovale), single dose on day 2 with ACT for falciparum
   (confirm the dose, 0.75 mg/kg, is not stated here and the day); not in pregnancy or infants (current age cut-off);
   WHO weekly 0.75 mg/kg for 8 weeks in deficiency.
9. National Sickle Cell Anaemia Elimination Mission (2023) screening age up to 40 years.
10. Mitapivat approval wording (adults with PK deficiency; FDA 2022, EMA 2022) and the post-splenectomy reticulocyte
    rise in PK deficiency.
11. B12 deficiency trap: "MCV often above 110 fL" and schistocytes in pseudo-TMA.

## Review (reviewer agent, 15 Dec 2026)

- Confirmed: HS inheritance, ankyrin, MCHC, EMA as preferred confirmatory test, splenectomy after about 6 years with
  vaccines at least 2 weeks before, partial splenectomy (BSH HS guideline 2011, Bolton-Maggs et al.); stomatocytosis
  thrombosis risk; G6PD trigger list and repeat testing after haemolysis; NCVBDC primaquine regimens and WHO 0.75 mg/kg
  weekly for 8 weeks (consistent with `malaria-diagnosis-treatment`); NSCAEM 2023 screening to age 40; mitapivat (FDA
  and EMA 2022, adults).
- Fixed: folic acid is advised for moderate and severe HS (BSH), not every patient; "15 to 20 days" survival removed
  (varies); reticulocytosis also after replacing iron, B12 or folate; primaquine infant cut-off stated (India: under
  1 year, as in the malaria notes).
