# Media plan: hypocalcaemia, hypoparathyroidism and vitamin D deficiency (ch. 410, topic 3 of 3)

One line per level-1 section: the media it has, or none and why. 2 pictures placed, no lesson (chapter 410's lesson is
in calcium-hypercalcaemia).

- `h-hypo-approach`: wanted, not placed: Trousseau sign (carpal spasm with a cuff, hand only). Europe PMC search
  returned 500 errors on 15 Dec. Search again; a simulated teaching image would also do (ADR-0010).
- `h-hypo-acute`: none. Doses and order are a list.
- `h-hypo-hpth`: one picture placed after `b-hypo-hp-dx`: non-contrast head CT with bilateral basal ganglia
  calcification in hypoparathyroidism (`b-hypo-fahr-image`). Teaches a long-term complication a doctor must recognise
  on a scan ordered for seizures.
- `h-hypo-vitd`: one picture placed after `b-hypo-osteo`: pelvic X-ray with a femoral pseudofracture (Looser zone) and a
  completed fracture (`b-hypo-looser-image`). The patient had hypophosphataemic osteomalacia; the caption says that the
  sign is the same in vitamin D deficiency. A rickets wrist X-ray would teach the child's form if found later.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| hypopara-basal-ganglia-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13659184.1/cureus-0018-00000116181-i02.webp | Non-contrast head CT: bilateral basal ganglia calcification in hypoparathyroidism (Figure 2) | CT: Cureus 2026;18(9):e116181, CC BY 4.0, via PMC | bb109f2e8258b69ce2d5bf81c3d7e6b1918827a0462baadbf648dab647ddde8e |
| osteomalacia-looser-zone-pelvis | https://pmc-oa-opendata.s3.amazonaws.com/PMC13789287.1/cureus-0018-00000118448-i04.webp | Pelvic radiograph: femoral pseudofracture and fracture in hypophosphataemic osteomalacia (Figure 4) | Radiograph: Cureus 2026;18(10):e118448, CC BY 4.0, via PMC | ef55f37bcc0308f4c57b273f4dca560c16e7aef450e8c377847a869254b7c0d7 |

Licences checked from PMC13659184.1.json and PMC13789287.1.json: `license_code` "CC BY". 1600 x 667 px and
1600 x 1133 px. No faces or brand names (the pelvic film shows normal anatomy, no identifying detail).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 410; `source.pages` is the whole chapter, 3169 to 3190. No block-level pages.
- Tuning: 4 sections, 39 blocks, 9 questions (2, 1, 3, 3 per section), 18 cards (5, 3, 5, 5), 2 pictures, 0 lessons.
- Cross-references in text: calcium-hypercalcaemia, lytes-potassium (hypomagnesaemia), ckd-complications.

## Verify

1. Chvostek in about 10% of normal people; Trousseau within 3 minutes.
2. IV calcium threshold (corrected below about 7.5 mg/dL), bolus 10 to 20 mL 10% gluconate over 10 to 20 min,
   infusion 0.5 to 1.5 mg/kg/h; 93 mg per 10 mL gluconate, about 270 mg per 10 mL chloride; magnesium sulphate 2 g.
3. Post-surgical share about 75%; permanent after 12 months.
4. 2022 international guideline (Khan AA, Bilezikian JP et al, J Bone Miner Res 2022) definition (two occasions at
   least 2 weeks apart) and targets; calcium-phosphate product below 55 mg2/dL2 may be older wording.
5. Palopegteriparatide approval dates (EMA Nov 2023, FDA Aug 2024), PaTHway trial citation (Khan AA et al, JBMR 2023),
   rhPTH(1-84) withdrawal (end of 2024).
6. Endocrine Society 2024 vitamin D guideline (Demay MB et al) recommendations as summarised.
7. Vitamin D cut-offs (20 and 10 to 12 ng/mL) and 2011 Endocrine Society 30 ng/mL.
8. Indian loading regimen 60,000 IU weekly for 8 weeks; maintenance options; Sanders 2010 trial (500,000 IU yearly,
   more falls and fractures, JAMA 2010).
9. CNNS 2016-18 figures (14%, 18%, 24% below 12 ng/mL; urban and northern excess); Aparna P et al 2018; FSSAI 2018
   fortification standards for oil and milk.

## Review (reviewer agent, 15 Dec 2026)

- Confirmed against the Second International Workshop guidelines (Khan AA et al, JBMR 2022, endocrinology.org copy):
  diagnosis on two occasions at least 2 weeks apart; permanent after 12 months; post-surgical about 75%; targets
  low-normal or just below calcium, normal urine calcium, normal magnesium, avoid hyperphosphataemia.
- Item 4 fixed: the 2022 guidelines give no calcium-phosphate product target; "below 55" removed.
- Item 8 fixed: daily alternative to the weekly load changed to "about 6,000 IU a day for 8 weeks".
- Confirmed from knowledge: items 1, 2, 3, 5 (EMA Nov 2023, FDA Aug 2024, PaTHway JBMR 2023), 6, 7, 9 (CNNS 14/18/24%;
  Aparna P et al JFMPC 2018; FSSAI 2018). Not re-checked online: Sanders 2010 trial details.
- Consistent with lytes-potassium (calcium gluconate, magnesium) and ckd-complications (CKD-MBD).
