# Media plan: Rheumatic fever, rheumatic heart disease and endocarditis in children

- `h-rhd-gas`: none. Signs and doses are tables; no pictures in this set.
- `h-rhd-arf`: none. Criteria are a table and an algorithm. An echo clip of mitral regurgitation could be added later.
- `h-rhd-long`: none. Prophylaxis and valve care are tables.
- `h-rhd-ie`: none. Criteria and drugs are tables. An echo of a vegetation could be added later.

## Coverage map

- Group A streptococcus (chapter 229): throat, scarlet fever, toxic shock, antibiotic doses: `b-rhd-why` to `b-rhd-scarlet`
- Rheumatic fever (chapters 229 and 487): major signs, Jones criteria, algorithm, attack treatment: `b-rhd-arfwhat` to `b-rhd-neither`
- Rheumatic heart disease (chapter 487): prophylaxis, injection safety, valve lesions, India: `b-rhd-prophy` to `b-rhd-india`
- Infective endocarditis (chapter 486): who, signs, Duke-ISCVID, cultures, drugs, surgery, dental cover: `b-rhd-iewho` to `b-rhd-dental`
- Left out: glomerulonephritis after strep (gn-haematuria-iga-hsp), impetigo and cellulitis (staph-strep-skin-bone), PANDAS (uncertain entity), full heart failure care (hf-myocarditis-cardiomyopathy)

## Verify

Confirmed while building:
- Jones criteria 2015, high-risk and low-risk columns; aspirin 50 to 70 then 50 mg/kg/day then half; prednisolone 2 mg/kg/day for 2 to 3 weeks and taper; benzathine penicillin 6 and 12 lakh units at the 27 kg line, every 4 weeks; penicillin V 250 mg twice a day; prophylaxis 5/21, 10/21, 10/40: IAP STG 2022 acute rheumatic fever, text and flowchart read.
- Throat doses (penicillin V, amoxicillin, azithromycin 12 mg/kg at most 500 mg for 5 days, clindamycin 7 mg/kg three times a day at most 300 mg) and McIsaac score: IAP STG 2022 acute tonsillopharyngitis. The IAP text divides amoxicillin; once a day is also accepted (AHA).
- Prednisolone at most 80 mg a day: PMC13862469. Valproate 20 to 25 mg/kg/day in chorea: PMC9179053, PMC5459984.
- Furosemide 1 to 2 mg/kg, enalapril 0.1 to 0.5 mg/kg/day: IAP STG 2022 heart failure.
- 2023 Duke-ISCVID criteria: MSD Manual copy of the published table; classes by count from PMC13784510 (original version column).
- Dental prophylaxis doses, 30 to 60 minutes: PMC13524779, PMC13203871. Warfarin over rivaroxaban (INVICTUS): PMC13719647.
- Vancomycin 40 mg/kg/day for streptococci and staphylococci, 60 in the same AHA 2015 statement for other use: core.ac.uk 84885732 quotes it.
- WHO 2024 on silent disease, no routine allergy test, lignocaine; IAP 2008 durations; Delhi echo surveys: same as the reviewed medicine notes arf-diagnosis and arf-management.

Reviewer (26 Dec 2026):
- Confirmed: penicillin G at most 240 lakh units, ampicillin 300 mg/kg/day at most 12 g, ceftriaxone 100 mg/kg/day at most 4 g, gentamicin 3 mg/kg/day (PMC12321510); cefazolin at most 2 g three times a day, oxacillin group at most 12 g a day, vancomycin first dose at most 1 g (UCSF children's dosing card 2025); cefazolin 100 mg/kg/day (PMC12063468).
- Confirmed: vancomycin 40 and 60 mg/kg/day in the AHA 2015 statement (core.ac.uk 84885732). That paper also quotes a 2 g a day ceiling; the note uses 1 g a dose to start, then levels.
- Confirmed: blood culture 1 to 3 mL in infants, 5 to 7 mL in children, 3 samples (Medscape paediatric endocarditis). Tablets instead of injections in severe valve disease (PMC9075066).
- Confirmed: naproxen 10 to 20 mg/kg/day (Ralph and Currie, Australian Prescriber 2022, which allows up to 1,250 mg; the note keeps the lower 1 g); prednisolone at most 80 mg and furosemide 1 to 2 mg/kg (same paper). Enalapril at most 20 mg a day from 20 to under 50 kg (UK product sheet, for high blood pressure).
- Corrected: prednisolone course now has the half-dose step of 2 to 3 weeks (IAP flowchart); treatment table caption no longer gives IAP as source for valproate and naproxen, which it does not list.
- Added: gentamicin and ceftriaxone doses for enterococcus, first cover when the germ is unknown, transplant valve disease in the dental list, echo criteria for silent carditis (mitral figures: PMC13122888).
- UNCHECKED: aspirin at most 4 g a day; furosemide at most 40 mg a dose; echo figures for the aortic leak (Jones 2015, standard teaching); first cover of cloxacillin with ceftriaxone (standard practice, follows adult ESC advice); penicillin within 9 days; balloon valvotomy conditions; review at 12 months.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-rheumatic-nodules-hand | https://pmc-oa-opendata.s3.amazonaws.com/PMC10151002.1/cureus-0015-00000036967-i02.jpg | Subcutaneous nodules over finger joints in acute rheumatic fever (Figure 2) | Photo: Cureus 2023;15(3):e36967, CC BY 3.0, via PMC | af81ec3d9a8bf173ad26df6051a3ae4f3938f1e787c934d5bfe997fcb61c5620 | after `b-rhd-major`: Nodules are easy to miss: feel for them |
| paed-rheumatic-mitral-jet-echo | in library | Mitral regurgitation jet on colour Doppler in early-onset rheumatic carditis (Figure 3) | Echo: Cureus 2026;18(2):e102784, CC BY 4.0, via PMC | 3221789fb58f452381daac8b15963c9caeb6d38ec4ca3e05c22c3cd2e8ea8f75 | after `b-rhd-echo`: What a pathological mitral jet looks like |
| paed-janeway-lesion-adolescent | https://pmc-oa-opendata.s3.amazonaws.com/PMC9181776.1/jcm-11-03217-g001.jpg | Janeway lesion on the finger of a 15-year-old with endocarditis (Figure 1) | Photo: J Clin Med 2022;11(11):3217, CC BY 4.0, via PMC | 3a6b0b7acd1a439cbd07b07eb556794a4d96cc6283f18e3140d48b33a9307bb4 | after `b-rhd-iesigns`: Look at the hands of a child with long fever |
| paed-aortic-vegetation-child-echo | https://pmc-oa-opendata.s3.amazonaws.com/PMC9181776.1/jcm-11-03217-g004.jpg | Echo: aortic valve vegetation in a 13-year-old with a bicuspid valve (Figure 4) | Echo: J Clin Med 2022;11(11):3217, CC BY 4.0, via PMC | 9c992dae31d838b0f38915fc4c7ebcf0bfd92bff78cf24e3d3249ee95afad8c1 | after `b-rhd-duke`: The vegetation is a major imaging criterion |
