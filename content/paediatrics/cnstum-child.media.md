# Media plan: Brain tumours in children: catch them before the pressure does

- `h-bto-see`: none. Signs by age are a table and a list.
- `h-bto-icp`: none. One algorithm.
- `h-bto-types`: none. Place and type are tables. MRI of a cyst with a nodule and of a midline mass would help later.
- `h-bto-after`: none. One case and one table.

## Coverage map

- Central nervous system tumours in childhood (546): presentation `b-bto-epi` to `b-bto-gastritis`; first care `b-bto-steps` to `b-bto-hormone`; tumour types `b-bto-place` to `b-bto-others`; complications and late effects `b-bto-mute` to `b-bto-shunt`; India `b-bto-india`
- Left out: spinal cord tumours, radiation planning and drug schedules (specialist); headache and hydrocephalus in detail (raisedicp-headache-stroke, cns-malform-hydrocephalus-ntd); neurofibromatosis and tuberous sclerosis (neurocut-movement-demyel)

## Verify

Confirmed while building:
- NICE NG12 (page read 26 Dec 2026): within 48 hours for newly abnormal cerebellar or other central neurological function.
- Red flags of headache, including age under 6 years and pain at the back of the head: IAP STG 2022 paediatric headache, read.
- HeadSmart, 14.4 to 6.7 weeks: PMC12911601.
- Dexamethasone 0.2 mg/kg/day, max 8 mg/day, 1 or 2 doses, under 14 days: PMC9463277. It is a recommendation from one 10-year UK series, not a national guideline.
- 3% saline 3 mL/kg and mannitol 0.25 to 0.5 g/kg: same as our note men-encephalitis-acute.
- Global survival 47% to 86% and 84% to 100%: PMC10013647.
- Cerebellar mutism, over 25% in pooled studies: PMC13740015.
- Dordaviprone, FDA accelerated approval 6 August 2025, age 1 year and over, H3 K27M, progressive after prior therapy: PMC13785164.
- Medulloblastoma groups, risk, timing of radiation and CSF; low-grade glioma drugs; DIPG 39 Gy in 13; ependymoma, germ cell tumours, craniopharyngioma, late effects; Tata Memorial randomised trial: agree with our reviewed notes pedcns-medulloblastoma, pedcns-glioma-ependymoma and pedcns-germcell-craniopharyngioma (content/radiation-oncology).

Reviewer (26 Dec 2026):
- Confirmed: imaging after 2 weeks of persistent nausea or vomiting (guideline quoted in PMC9280403). On-waking vomiting with any sign should not wait 2 weeks, as the note's question shows.
- Confirmed: brain tumours lead cancer deaths in children (PMC13605142, PMC13654326). Mutism 1 to 6 days after surgery (PMC12477857; 1 to 10 in PMC12872776).
- Confirmed: 3% saline 3 mL/kg (South Thames Retrieval Service 2017; Queensland, range 1 to 5 mL/kg over 10 to 15 minutes; Glasgow over 5 minutes).
- Added: maximum 250 mL for a 3% saline bolus (Brown University Health paediatric head injury pathway, which gives 5 mL/kg, max 250 mL).
- Corrected: intubate at GCS "under 8" to "8 or less" (same pathway).
- Added: chemotherapy first under about 3 years in medulloblastoma, already in the question on that tumour.
- UNCHECKED: dexamethasone 0.2 mg/kg/day, max 8 mg/day, rests on one UK series (PMC9463277); no national guideline found.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-medulloblastoma-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13453439.1/gr1.jpg | Sagittal T1 MRI with contrast: medulloblastoma obstructing the fourth ventricle (Figure 1) | MRI: Acad Pathol 2026;13(4):100283, CC BY 4.0, via PMC | 8a28da0b216d49c3f09fd3c7ce4aeeba62d15d7af188401bc2fac1d07c4a7f6c | after `b-bto-place`: Links the midline mass to hydrocephalus |
| paed-dipg-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC11940218.1/cancers-17-00931-g002.jpg | MRI of diffuse intrinsic pontine glioma before and after trial CAR T-cell therapy (Figure 2) | MRI: Cancers (Basel) 2025;17(6):931, CC BY 4.0, via PMC | 67e7da760f27f41108fd44f8250be63a27a2fe602833ade6f76dbe745c60647b | after `b-bto-dipg`: The swollen pons that makes the diagnosis |
| paed-craniopharyngioma-ct-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13510043.1/biomedicines-14-01808-g004.webp | CT and MRI of adamantinomatous craniopharyngioma in a 7-year-old (Figure 4) | Scan: Biomedicines 2026;14(8):1808, CC BY 4.0, via PMC | bf9e78809214806bc793038e05d1bbf45dc48314dffab9b414c08e6e2b309cee | after `b-bto-others`: Calcium plus cysts above the sella |
