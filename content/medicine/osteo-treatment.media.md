# Media plan: osteoporosis drugs, drug holidays and glucocorticoid bone loss (ch. 411, topic 2 of 2)

One line per level-1 section: the media it has, or none and why. One picture. One active lesson (`b-ost-lesson`, a
66-year-old with two vertebral fractures and a recent stroke: what to fix before a drug, which anabolic, what follows,
and a late denosumab dose). It is the only active lesson in chapter 411.

- `h-ost-base`: none. Calcium and vitamin D advice is numbers and lists; a food photo would be decorative.
- `h-ost-bisphos`: one X-ray (`b-ost-aff-image`): an incomplete atypical femoral fracture with lateral cortical
  beaking, the sign a reader must recognise on a film.
- `h-ost-dmab`: none. The rebound is about timing; text and a pearl carry it.
- `h-ost-anabolic`: the active lesson; no picture (the choices are about sequence and contraindications).
- `h-ost-gio`: none. Risk tiers are a table.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| aff-lateral-cortical-beak-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC12971465.1/fendo-17-1761311-g001.jpg | Incomplete atypical femoral fracture with lateral cortical beaking (Figure 1) | X-ray: Front Endocrinol (Lausanne) 2026;17:1761311, CC BY 4.0, via PMC | 55e56f0f45a19eb0ee20049ee6bf5cbda288a634f4fdf25f9372a10b768d667b |

Licence read from the PMC open-data JSON: `license_code` "CC BY". Image 659 x 726 px; no faces or brand names (a
French side marker "D COUCHE" only). Not used by any other note (sha256 grep, 15 Dec).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 411; `source.pages` 3191 to 3208. No block-level pages, no figure numbers, no quotations.
- Tuning: 5 sections, 35 blocks, 7 questions (1, 2, 1, 2, 1), 20 cards (4, 5, 3, 4, 4), 1 picture, 1 lesson.
- Cross-references in text: calcium-hypercalcaemia (vitamin D toxicity), osteo-diagnosis.

## Verify

1. Calcium 1000 to 1200 mg/day; vitamin D 800 to 1000 IU; 25(OH)D targets (20 vs 30 ng/mL).
2. 500,000 IU yearly oral vitamin D trial (Sanders, JAMA 2010): more falls and fractures.
3. India: dietary calcium intake "roughly 300 to 600 mg/day"; ICMR-NIN 2020 adult calcium requirement (1000 mg, more
   after menopause); 60,000 IU weekly for 8 weeks then maintenance; Aparna et al. 2018 citation.
4. Ibandronate: no hip fracture evidence; ibandronate IV 3 mg every 3 months; zoledronic acid CrCl cut-off 35 mL/min.
5. ONJ incidence at osteoporosis doses (1 in 10,000 to 1 in 100,000 patient-years); AFF higher in Asian women.
6. Drug holiday rules: 5 years oral / 3 years IV; continue to 10 / 6 years if high risk (ASBMR 2016 task force,
   Endocrine Society 2019).
7. FREEDOM effect sizes (vertebral about 68%, hip about 40%); rebound from about 7 months; "never more than 4 weeks
   late"; ECTS 2021 zoledronic acid timing (6 months after last dose).
8. Teriparatide 20 micrograms daily, 2-year usual limit (US label changed 2020); abaloparatide 80 micrograms; VERO and
   ACTIVE trials; romosozumab 210 mg monthly x 12, ARCH cardiovascular signal, "within a year of MI or stroke".
9. DATA-Switch: denosumab to teriparatide causes transient hip BMD loss.
10. ACR 2022 GIOP: 2.5 mg/day for more than 3 months; assess within 6 months; risk tiers and FRAX cut-offs in the
    table (moderate 10-19% / hip 1-3%; high 20% / 3%; very high: prior fracture, T -3.0 or lower, 30 mg/day for over
    30 days or high cumulative dose); anabolic preference at very high risk; oral bisphosphonate first for moderate.
11. Treatment failure definition (IOF working group 2012) and CTX / P1NP behaviour.
12. Teriparatide price in India ("several thousand rupees a month") and biosimilar availability.

## Reviewer checks (15 Dec 2026)

- Confirmed: Sanders JAMA 2010; ibandronate dosing and no hip evidence; zoledronic acid CrCl 35; ONJ 1 in 10,000-100,000 patient-years (ASBMR task force); AFF higher in Asian women; ASBMR 2016 holiday rules; FREEDOM (68% vertebral, 40% hip); ECTS 2021 zoledronic acid 6 months after last denosumab; teriparatide 20 mcg, abaloparatide 80 mcg, romosozumab 210 mg x12 and MI/stroke within a year; DATA-Switch; Aparna 2018.
- Fixed (ACR 2022 GIOP full text, Table 1): very high risk is T-score -3.5 or lower (not -3.0), also FRAX major 30% or hip 4.5%, GC 30 mg/day for over 30 days or 5 g/year; high risk FRAX 20-29% / hip 3-4.4% / T -2.5 to above -3.5; moderate includes T -1.0 to -2.4; moderate-risk drugs are conditional with no preferred order (removed "oral bisphosphonate first choice"); high risk: denosumab or PTH analogue conditionally preferred over bisphosphonates; reassessment interval removed. Question 7 option C changed to raloxifene (teriparatide had become a defensible answer).
- Still uncertain: Indian teriparatide price wording; ICMR-NIN 2020 postmenopausal calcium figure.
