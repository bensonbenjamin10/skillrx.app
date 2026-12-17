# Media plan: vitamin-trace-minerals (chapter 333, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 3 pictures
placed, no video, no active lesson (the chapter is a catalogue of signs and doses; a step-by-step case does not teach
it better than the tables and questions).

- `h-vit-b`: one picture, `b-vit-casal-image` after `b-vit-niacin-causes` (kind photo): a Casal necklace, the band of
  dark scaly skin round the sun-exposed neck in pellagra. The face is covered by a cloth in the source photo; no
  identifiable features. Teaches the photosensitive distribution that prose describes poorly.
- `h-vit-a`: one picture, `b-vit-bitot-image` after `b-vit-xeroph-table` (kind photo): a Bitot spot on the bulbar
  conjunctiva with an arrow, close crop of one eye (eyelids and lashes only, not identifiable). Teaches what grade X1B
  looks like.
- `h-vit-dcek`: one picture, `b-vit-scurvy-image` after `b-vit-c` (kind photo): perifollicular purpura on a leg.
  Teaches the follicle-centred pattern that separates scurvy from platelet purpura and vasculitis.
- `h-vit-minerals`: none. Zinc dermatitis or a goitre photo would help a little; none searched within the time cap.
  A fluorosis photo (mottled teeth, genu valgum) is a candidate for a later pass.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| pellagra-casal-necklace | https://pmc-oa-opendata.s3.amazonaws.com/PMC12066872.1/cureus-0017-00000082088-i03.jpg | Casal collar hyperpigmentation of the neck in pellagra (Figure 3) | Photo: Cureus 2025;17(4):e82088, CC BY 4.0, via PMC | b9dfad5116704b0339cfbb20e993819df2fddb3aea24190f7a1be38a4abc8b49 |
| bitot-spot-conjunctiva | https://pmc-oa-opendata.s3.amazonaws.com/PMC10402931.1/cureus-0015-00000042961-i01.jpg | Bitot spot on the bulbar conjunctiva in vitamin A deficiency (Figure 1) | Photo: Cureus 2023;15(8):e42961, CC BY 4.0, via PMC | c237f56a390b9fd10b0825580a4741ee3045c6d2373a5db2e01f54a933ac729e |
| scurvy-perifollicular-purpura | https://pmc-oa-opendata.s3.amazonaws.com/PMC8007537.1/gr2.jpg | Perifollicular purpura in scurvy (Figure 2) | Photo: An Bras Dermatol 2021;96(2):257-258, CC BY 4.0, via PMC | 41f22f4f3dc8b4b6ee5a08a79d75e8f4a0de9e578dd837f169a0ed4dc14a6457 |

Licences read from each S3 article JSON: `license_code` "CC BY" for all three. Sizes: 750 x 677, 750 x 489,
603 x 803 px. No brand names; no identifiable faces. Europe PMC returned 503, so the search used OpenAlex (open
access, CC BY) and the PMC S3 copies, as the brief allows. No sha256 already used in another note.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e chapter 333; `source.pages` is the whole chapter, 2523 to 2533. No block-level pages.
- Cross-references, not repeated: B12 and folate in `mega-causes-clinical` and `mega-diagnosis-treatment`; Wernicke
  and alcohol in `aud-alcohol-use-disorder`; iron in `ida-iron-deficiency`.
- Tuning: 4 sections, 46 blocks, 10 questions (3, 2, 3, 2), 19 cards (5, 4, 5, 5), 3 pictures. Warm-up
  `q-vit-wernicke`, `q-vit-scurvy`.

## Verify

1. EFNS 2010 Wernicke dose: 200 mg IV three times a day until no further improvement.
2. Thiamine stores "about 2 to 3 weeks"; tryptophan to niacin ratio 60:1; jowar (leucine) hypothesis for pellagra.
3. Nicotinamide dose 100 to 300 mg a day in divided doses.
4. WHO xerophthalmia treatment (200,000 / 100,000 / 50,000 IU on day 1, 2 and 14); women of reproductive age up to
   10,000 IU daily or 25,000 IU weekly.
5. India vitamin A schedule: 100,000 IU at 9 months, 200,000 IU six-monthly to 5 years, nine doses.
6. CNNS 2016 to 2018: low serum retinol "roughly one in six" children aged 1 to 4 (my recollection about 18%); the
   B12, folate, vitamin D and zinc deficiency shares deliberately left unquantified.
7. NFHS-5: anaemia 57.0% in women 15 to 49, 67.1% in children 6 to 59 months; iodised salt use "well over nine in
   ten" households (about 94%).
8. Endocrine Society 2024 vitamin D guideline: against routine 25(OH)D testing and thresholds in healthy adults
   under 75. Indian 60,000 IU weekly for 8 weeks regimen and 600,000 IU injections; toxicity usually above 150 ng/mL.
9. Scurvy dose 300 to 1,000 mg a day for about a month.
10. Salt iodine 30 ppm at manufacture, 15 ppm at consumer (FSS regulations); NIDDCP renamed 1992.
11. Selenosis in seleniferous areas of Punjab (Hoshiarpur and Nawanshahr; Hira et al., Curr Sci 2004).
12. Fluorosis states and the 1.5 mg/L permissible limit (BIS IS 10500).
13. Vitamin K 1 mg IM at birth (India: Home Based Newborn Care and facility newborn care guidance).

## Review (reviewer agent, 17 Dec 2026)

Verify list checked:
1. EFNS 2010 200 mg IV tds confirmed; `b-vit-glucose-trap` now also names the UK 500 mg tds regimen so it agrees with
   `aud-alcohol-use-disorder` (which teaches 500 mg tds for treatment, 250 mg daily for prevention).
2. Stores, 60:1 ratio, jowar/leucine hypothesis: standard teaching, kept.
3. FIXED: nicotinamide "100 to 300 mg a day" was below treatment dose; now about 300 mg a day in divided doses
   (100 mg tds) until healed (MSF clinical guidelines; WHO 2000 Pellagra in major emergencies).
4-5. WHO xerophthalmia (day 1, 2, 14; 200,000 / 100,000 / 50,000 IU) and India's nine-dose schedule confirmed.
6. CNNS: 17.6% of children 1-4 with serum retinol below 20 ug/dL (PMC8959797); "roughly one in six" kept.
7. NFHS-5 57.0% / 67.1% anaemia and 94% iodised salt confirmed; matches `ida-iron-deficiency`.
8. FIXED: Endocrine Society 2024 wording. It advises against routine 25(OH)D screening generally (not only "under
   75") and does not endorse a target level; reworded.
9-13. Scurvy dose, 30/15 ppm (FSS regs 2011), NIDDCP 1992, Punjab selenosis, BIS 1.5 mg/L, vitamin K 1 mg IM: consistent
   with sources, kept.

Pictures: all three re-downloaded from S3, sha256 and sizes match, `license_code` "CC BY", citations match credits.
FIXED alt and caption of `b-vit-casal-image` (pigment is two bands meeting in a V above the sternum, not a full ring;
removed the unverifiable collar-shade claim). FIXED `b-vit-bitot-image`: laterality and "foamy" not visible, removed.
Scurvy picture and caption accurate.
