# Media plan: The child's mouth: teeth, caries, dental injury, clefts and common sores

- `h-orl-teeth`: none. Eruption, prevention and treatment are tables.
- `h-orl-injury`: none. The steps for a lost tooth are an algorithm.
- `h-orl-mouth`: none. No picture of a child's face is used.

Light note.

## Coverage map

- Dental caries (chapter 358): `b-orl-caries` to `b-orl-treat`
- Development of teeth (353): `b-orl-erupt`, `b-orl-teething`, clues in `b-orl-film`
- Oral disorders with other conditions (354), syndromes (357): `b-orl-perio`, `b-orl-film`, `b-orl-cleft`
- Malocclusion (355): one row of `b-orl-other`
- Cleft lip and palate (356): `b-orl-cleft` to `b-orl-robin`; operations are in the surgery note
- Periodontal diseases (359): `b-orl-perio`, gum row of `b-orl-sores`
- Dental trauma (360): `b-orl-first` to `b-orl-other`
- Oral soft tissue lesions (361): `b-orl-sores`; salivary glands and jaws (362): `b-orl-lumps`; dental radiology (363): `b-orl-film`
- Left out: orthodontic treatment, jaw tumours

## Verify

Confirmed while building:
- Caries signs, paste amounts, first visit, 30 to 60% of preschool children (IAP STG 2022 dental caries; Indian Pediatr 2024;61:281 for the smear and pea sizes).
- Amoxicillin 25 to 45 mg/kg/day in 2 doses, at most 875 mg; nystatin 2 mL four times a day in infants, 4 to 6 mL older (AAPD useful medications 2026, read; IAP STG oral thrush 1 to 2 mL each cheek).
- No antibiotic for a localised swelling; antibiotic for facial swelling with fever (AAPD antibiotic therapy 2026).
- Avulsion: milk, 15, 30 and 60 minutes, 2-week splint, 7 days of antibiotic, no replanting of milk teeth (IADT 2020 text and AAPD flowsheet 2026).
- Cleft ages, feeding, incidence: agree with the surgery cleft note; IAP STG 2022 (lip from the third month, palate from the ninth).
- Aciclovir and endocarditis prophylaxis: DOSES.md.

Reviewer (26 Dec 2026):
- Confirmed: IAP STG 2022 dental caries, thrush and cleft chapters read again; smear and pea sizes (Indian Pediatr 2024;61:281, read); rinse and storage of the tooth, 2-week splint (PMC13823780, quoting IADT 2020); recurrent parotitis settles in adolescence, screen for HIV (PMC10649241, PMC10460917).
- Corrected: late first tooth "13 to 18 months" to "18 months (some texts say 13)" (GPnotebook: 18 months). Nystatin 7 to 14 days to 10 to 14 days (IAP; same as the fungal note). Gum pearls named Bohn nodules.
- Added: herpangina and hand, foot and mouth disease row in `b-orl-sores`.
- UNCHECKED, standard teaching: other eruption ages; thumb sucking to 4 years; orthodontic check at 7 years; causes of early tooth loss; National Oral Health Programme wording; RBSK list; 7 days of antibiotic after replanting (writer read IADT and AAPD, not opened again).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-severe-ecc | https://pmc-oa-opendata.s3.amazonaws.com/PMC13115513.1/children-13-00489-g002.jpg | Severe early childhood caries of the upper front teeth (Figure 2) | Photograph: Children (Basel) 2026;13(4):489, CC BY 4.0, via PMC | ead344c00ac7dc5fefa7f953c6214063a43fc9686d29b9f79c5300ba3d72e395 | after `b-orl-caries`: What late decay looks like |
| paed-avulsed-incisor-milk | https://pmc-oa-opendata.s3.amazonaws.com/PMC10276759.1/cureus-0015-00000039198-i01.jpg | Avulsed permanent incisor: empty socket, X-ray, tooth in milk, saline rinse (Figure 1) | Photograph: Cureus 2023;15(5):e39198, CC BY 4.0, via PMC | bd6f5463862f9a2dc2de33e6912bf2e770c8b532ac19f2f80d18b047867c698b | after `b-orl-avul`: Milk, and a rinse without scrubbing |
| paed-replanted-incisor-splint | https://pmc-oa-opendata.s3.amazonaws.com/PMC13091927.1/cureus-0018-00000105530-i02.jpg | Flexible splint after replanting an avulsed incisor in an 8-year-old (Figure 2) | Photograph: Cureus 2026;18(3):e105530, CC BY 4.0, via PMC | b4369d56484eafd548bf981303962326b5e4f7457a4882064d3ed3e91918513d | after `b-orl-scrub`: What the dentist does after replanting |
| paed-herpetic-gingivostomatitis | https://pmc-oa-opendata.s3.amazonaws.com/PMC13419891.1/cureus-0018-00000111757-i01.jpg | Primary herpetic gingivostomatitis in an 8-year-old (Figure 1) | Photograph: Cureus 2026;18(6):e111757, CC BY 4.0, via PMC | 1538fcb586bf57bdad47bca32641bff5625e595bacf551f38ee42e516f15fab9 | after `b-orl-sores`: Herpes against thrush and aphthae |
