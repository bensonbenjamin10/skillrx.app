# Media plan: pitrt-indications-nonfunctioning (topic 1 of 2, chapter 41 Fractionated Radiation Therapy and Stereotactic Radiosurgery for Pituitary Adenomas, Perez & Brady 8e)

## Coverage map (chapter 41, every sub-heading; builder, 22 Dec 2026, from the licensed 8e text)

Topics: IN = pitrt-indications-nonfunctioning, FT = pitrt-functioning-toxicity.

| Chapter sub-heading | Where it is taught |
|---|---|
| Anatomy: gross anatomy and embryology | IN `b-pr-anat` (sella relations that matter for planning). Embryology (Rathke pouch, pars tuberalis/intermedia) left out: no planning consequence; basic anatomy in the medicine note "Pituitary adenomas: mass effects, incidentalomas and prolactinoma". |
| Function and blood supply (hormones, portal system, hypophyseal arteries) | IN `b-pr-anat` (superior hypophyseal supply to gland and chiasm). Hormone physiology left to the medicine note "Hypopituitarism: causes, Sheehan syndrome, apoplexy and replacement". |
| Pituitary disorders (hypersecretion, hypopituitarism causes, mass effect) | IN `b-pr-goals`, `b-pr-vision-trap`; causes of hypopituitarism left to the medicine notes. |
| Pituitary adenomas (WHO, PitNET, epidemiology) | IN `b-pr-who`, `b-pr-types`. |
| Histopathology and grading (lineage, transcription factors, null cell shift, high-risk subtypes, carcinoma) | IN `b-pr-who`, `q-pr-lineage`, `b-pr-aggressive`, `q-pr-aggr`. WHO 2022 renames carcinoma "metastatic PitNET" (newer than the chapter's wording; said in the block). |
| PitNET clinical presentation and treatment (prolactinoma, GH, ACTH, gonadotroph, TSH) | IN `b-pr-types` (first treatment and where RT fits); detail in FT sections 2 and 3 and the medicine notes. |
| Ionizing radiation techniques: conventional fractionated EBRT (ICRU volumes) | IN `b-pr-modalities`, `b-pr-volumes`, `b-pr-doses`. |
| Stereotactic radiosurgery (single, hypofractionated, frame/frameless, GTV = PTV) | IN `b-pr-modalities`, `b-pr-choice`, `b-pr-volumes`, `b-pr-isodose-pearl`. |
| Proton beam and other particle therapy | IN `b-pr-modalities`, `b-pr-choice` (children, large tumours). Carbon ions left out: investigational. |
| Choice of modality (3 to 5 mm from optic nerve, over 2.5 to 3 cm) | IN `b-pr-choice`, `b-pr-alg` node n-pr-tech, `q-pr-tech`, picture `b-pr-optic-img`. |
| Non-functioning PitNETs (surgery first, primary RT/SRS, conventional RT history) | IN `b-pr-goals`, `b-pr-primary`, `b-pr-nf-frt`. |
| Tumour control (single-fraction SRS series, meta-analysis, Table 41.1, risk factors) | IN `b-pr-nf-srs`, `b-pr-nf-table` (own table, pooled figures only), `b-pr-nf-risk`, `q-pr-risk`. Individual series rows not reproduced. |
| Hypofractionated SRS (21/3, 25/5, indications) | IN `b-pr-doses`, `b-pr-choice`, `b-pr-nf-srs`. The chapter's "20 Gy in 4" not used: ISRS 2020 gives 21/3 and 25/5. |
| Conventional/modern fractionated RT for NF (Table 41.2, Minniti 2015, Wilson comparison, protons Ronson) | IN `b-pr-nf-frt`, `b-pr-nf-table`. Wilson and Ronson series left out (old, small). |
| Timing of RT and SRS (adjuvant vs at progression) | IN `b-pr-nf-residual`, `q-pr-timing`, algorithm. |
| Upfront SRS | IN `b-pr-primary`. |
| Repeat SRS, re-irradiation | IN `b-pr-retreat`, `q-pr-recur`. |
| Functioning PitNETs, acromegaly, Cushing, prolactinoma, whole-sellar, temporary cessation of drugs | FT sections 1 to 3. |
| Toxicity: hypopituitarism, cranial nerves, OAR constraints (Table 41.5), second tumours, vascular | FT section 4. |
| Conclusion | Both summaries. |

## Media per section

1 picture placed; no video; no lesson (the chapter's one active lesson slot is unused: nothing here is a step-by-step calculation or case that teaches better than the algorithm).

- `h-pr-basics`: none. Anatomy is better taught by the medicine notes' diagrams; a coronal sella diagram we draw later would help (wanted: chiasm, cavernous sinus contents, ICA).
- `h-pr-when`: none. The algorithm carries it.
- `h-pr-tech`: `b-pr-optic-img`, six coronal MRI patterns of tumour and optic apparatus contact (PMC13800428 Fig 1). Wanted later: a CC BY Gamma Knife or LINAC dose plan for a cavernous sinus remnant with the 50% isodose and the chiasm contoured.
- `h-pr-nf`: none. Outcome figures are tables.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| pitrt-periotic-mri-patterns | https://pmc-oa-opendata.s3.amazonaws.com/PMC13800428.1/brainsci-16-01157-g001.webp | Coronal MRI patterns of tumour and optic apparatus contact in the sella (Figure 1) | Scan: Brain Sci 2026;16(11):1157, CC BY 4.0, via PMC | 27c8e0bd51d00c64ffab0bc1a8473bf440f4ba671889ba3934596623f47512c1 |

Licence checked in the PMC S3 json: license_code "CC BY". 1600 x 957 px. De-identified coronal MRI, no face, no brand names.

## Verify

1. ISRS NFPA practice opinion (Kotecha, Neuro Oncol 2020): pooled SRS control 94% at 5 years, 83% at 10; hypofractionated 97% at 5; recommended single-fraction margin 12 to 18 Gy (we say "14 to 16 Gy typical"); 21 Gy/3 and 25 Gy/5.
2. Mantziaris 2022 (adjuvant vs on-progression, same control, later hypopituitarism) and Pomeraniec 2018 (early better control): check the direction and wording of each result.
3. Upfront SRS: Lee WJ et al., Stereotact Funct Neurosurg 2020 (41 patients, cavernous sinus invasion): control 94% at 5 years and 85% at 10; new or worse deficiency 24.4% (as the chapter describes it; the chapter calls it multicentric).
4. WHO 2022: "metastatic PitNET" replaces pituitary carcinoma; immature PIT1-lineage listed as high risk. The 8e text keeps "carcinoma" (newer source used; said in `b-pr-who`).
5. ESE aggressive pituitary tumour guideline (Raverot 2018): definition wording and temozolomide first-line.
6. Minniti 2015 (Eur J Endocrinol): 68 patients, tumours over 3 cm, 45 Gy/25, control 97%/91%, hypopituitarism 40% at 5 years.
7. Maldar 2022 (J Neurooncol, Mumbai): 109 patients, median 13 Gy, 5-year control 93.3%, hypopituitarism 29.7% at 10 years, CN II 1.6%. Confirm the centre (authors include Misra BK; we say "Mumbai" only).
8. Losa 2017: 56% of recurrences after SRS out of field (mixed functioning and non-functioning).
9. Fractionated CTV/PTV margins (no CTV or a few mm; PTV 2 to 5 mm) are practice ranges, not a named guideline.
10. Hypofractionated schedules for functioning tumours: "little data" (chapter cites Iwata 2016 CyberKnife 3 to 5 fractions, 17.3% Cortina remission).
11. Chapter text gives the hypofractionated schedule "20 Gy in 4 fractions"; not used (not in ISRS 2020).

## Reviewer checks (independent reviewer, 22 Dec 2026; chapter re-read from the licensed 8e text)

- Coverage map checked against every chapter sub-heading: complete; omissions (embryology, Wilson and Ronson series, carbon ions, 20 Gy in 4) are reasoned. The chapter's typical single-fraction NF dose is 16 Gy (range 13 to 18 Gy, Pollock); our "14 to 16 Gy typical, 12 to 18 range" is consistent.
- `b-pr-nf-srs`: series range corrected to 93 to 100% at 5 years and 76 to 92% at 10 (chapter's tabulated series); optic neuropathy without growth "about 1 to 3%".
- Originality: `b-pr-retreat` rewritten (the re-irradiation sentences tracked the chapter's wording and order); card `c-pr-reirr` aligned.
- Verify 7 (Maldar 2022): figures match the chapter's Table 41.1 (109 patients, median 13 Gy, 93.3% at 5 years, 29.7% at 10 years, CN II 1.6%); the authors include Pattankar and Misra (Mumbai).
- India block: fair. Gamma Knife scarcity and LINAC SRS availability are practice statements, labelled as such by context.
