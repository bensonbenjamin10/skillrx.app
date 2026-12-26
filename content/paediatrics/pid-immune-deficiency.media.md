# Media plan: The child who keeps getting infections: inborn errors of immunity

- `h-pid-see`: none. Patterns and first tests are tables; no picture needed.
- `h-pid-t`: none. The SCID steps are an algorithm and a list; no picture needed.
- `h-pid-b`: none. Four conditions compared in a table; no picture needed.
- `h-pid-p`: none. Tables and lists carry the content; no picture needed.

## Coverage map

- 164 Orientation, 175 Innate immunity: `b-pid-normal`, `b-pid-signs`, `b-pid-pattern`, `b-pid-tests`, `b-pid-comp`
- 165 T-cell and combined: `b-pid-scid` to `b-pid-comb`, `b-pid-calcium`
- 166 B-cell and antibody: `b-pid-ab`, `b-pid-ivig`, `b-pid-tonsil`
- 167 Natural killer cells: `b-pid-pattern`, `b-pid-comp` (one line)
- 168 Neutrophils, 170 Phagocyte function, 171 Leukopenia: `b-pid-phag`, `b-pid-neut`, `b-pid-feverneut`
- 169 Eosinophils, 172 Leukocytosis: `b-pid-high`
- 173 Complement: `b-pid-comp`; hereditary angioedema treatment is in the allergy note
- 174 Immune dysregulation: `b-pid-dys`
- 176 Treatment: `b-pid-protect`, `b-pid-ivig`, `b-pid-cure`; transplant itself is in the note hsct
- Left out: gene lists, flow cytometry panels, drug treatment of each dysregulation disease (specialist work)

## Verify

Confirmed while building:
- SCID in India: 277 children, 23 transplanted, 75.8% died (PMC7897653). Lymphocytes below 2,500 per µL; transplant before 3.5 months (PMC6369708).
- Protection list: IVIG or SCIG 100 to 150 mg/kg weekly and trough above 800 mg/dL, co-trimoxazole 2.5 mg/kg trimethoprim twice a day after 30 days, fluconazole 3 to 6 mg/kg/day, breastfeeding stopped by 81% of centres if the mother is CMV positive (PMC8388237).
- IVIG 400 to 600 mg/kg (PMC10902166; content/medicine/pid-inborn-errors-immunity agrees). Trough aim 700 to 800 in the medicine note.
- Co-trimoxazole 5 mg/kg/day, at most 160 mg/day of trimethoprim (PMC10560124). Itraconazole 100 mg, 200 mg from 13 years or 50 kg (Gallin and others, N Engl J Med 2003, paper read).
- G-CSF start 5 mcg/kg/day (PMC12752848). Late cord separation, CD18 (PMC13091988). Family history the strongest sign; ten signs weak (PMC12039381, PMC13855672).
- Pyrazinamide resistance of BCG (PMC13709471, PMC12098544). XLA in India: onset 12 months, diagnosis 60 months, 145 patients (PMC7873890). Complement C5 to C9 and meningococcus (PMC6567562).
- ICMR registry figures and nodal centres (PMC13104740). Rare disease policy: Group 1 list (PIB annexure, August 2024), Rs 50 lakh (PIB release 1846230, 29 July 2022).
- Piperacillin-tazobactam in febrile neutropenia: DOSES.md.

Reviewer (26 Dec 2026):
- Confirmed: co-trimoxazole in CGD 5 mg/kg/day of trimethoprim, at most 160 mg a day (How I Treat CGD, J Hum Immun 2026; its table of prophylaxis; PMC10560124). Older US tables with 320 mg were not followed.
- Confirmed: ICMR registry, 676 patients, delay 16 months, combined defects most frequent (PMC13104740).
- Added: secondary causes of weak immunity; TREC newborn screening (PMC13797532); X-linked lymphoproliferative disease (PMC13494751); reactions to blood in IgA deficiency and washed cells (PMC13802340, PMC10210752).
- UNCHECKED (standard teaching): B cells under 2% in XLA; neutrophil and eosinophil cut-offs; autoimmune neutropenia clearing by about 5 years; counts twice a week for 6 weeks in cyclic neutropenia; transient low IgG mending by 2 to 4 years; cord separation later than 3 to 4 weeks. Fluconazole has no maximum stated because the dose is for an infant.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-scid-absent-thymus | https://pmc-oa-opendata.s3.amazonaws.com/PMC13120896.1/fimmu-17-1776191-g004.jpg | Chest X-ray: absent thymic shadow in X-linked SCID beside a normal infant (Figure 4) | Radiograph: Front Immunol 2026;17:1776191, CC BY 4.0, via PMC | d5fcdf0c1880379ced2790166dbf9722b4bc9424d05edcc87f16a2c1180e9fa3 | after `b-pid-scid`: A clue to SCID on a film every sick baby gets |
| paed-cgd-dhr-histogram | https://pmc-oa-opendata.s3.amazonaws.com/PMC11239527.1/fped-12-1384550-g004.jpg | DHR flow cytometry: respiratory burst in a healthy control and a patient with CGD (Figure 4) | Flow cytometry: Front Pediatr 2024;12:1384550, CC BY 4.0, via PMC | a8c023a7a3478ce9ce2137a6fef0ab7149160c094b098f8573485ea67d64823e | after `b-pid-phag`: How to read a DHR report |
