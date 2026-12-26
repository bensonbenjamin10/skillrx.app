# Media plan: The baby exposed to HIV, and the child living with it

- `h-hcx-birth`: none. No pictures in this set; the teaching is in tables and an algorithm.
- `h-hcx-test`: none. No pictures in this set; the teaching is in tables and an algorithm.
- `h-hcx-treat`: none. No pictures in this set; the teaching is in tables and an algorithm.
- `h-hcx-inf`: none. No pictures in this set; the teaching is in tables and an algorithm.

## Coverage map

- HIV and AIDS (chapter 322): `b-hcx-risk` to `b-hcx-ctxvol`: risk, prophylaxis, feeding, diagnosis, CD4, ART, monitoring, vaccines, disclosure
- Infections in immunocompromised persons (223): `b-hcx-defect`, `b-hcx-fn`
- Pneumocystis jirovecii (290): `b-hcx-ctx`, `b-hcx-pcp`, `b-q-hcx-pcpq`
- Left out: second-line and third-line ART, detailed TB treatment, primary immune deficiency (own notes or specialist care)

## Verify

Confirmed while building:
- Risk groups, drugs, 6 or 12 weeks, 72 hours, HIV-2 and protease inhibitor exceptions, syrup doses, feeding, six conditions, testing visits, vaccines: NACO EVTHS guidelines 2024, chapter 7 and Annexure 7, text read.
- Transmission rates, severe CD4 by age, presumptive diagnosis, first-line regimens, dolutegravir chart (Annexure 2), rifampicin changes, viral load timing, failure, co-trimoxazole prevention and treatment, prednisolone in children: NACO 2021 text read.
- WHO 2025: nevirapine preferred, three drugs for high risk: WHO news page of 7 January 2026; abacavir, lamivudine and dolutegravir named in the i-base report of IAS 2025.
- Febrile neutropenia drugs and 60 minutes: IAP STG 2022 Ch 28 read (it gives cefepime twice a day).
- Agrees with the medicine HIV notes on prophylaxis, load timing, co-trimoxazole from 6 weeks and TB timing. Two differences: `hiv-diagnosis-monitoring` says to test 6 weeks after breastfeeding stops, NACO says 3 months; `hiv-prevention` says mixed feeding raises risk, NACO now says ART makes it low.

Reviewer (26 Dec 2026):
- Confirmed: NACO 2024 (risk groups, Annexure 7 syrup doses, HIV-2 and protease inhibitor rule, feeding, testing visits, vaccines, transmission table) and NACO 2021 (regimens, presumptive criteria, TB and cryptococcal timing, co-trimoxazole volumes and stopping rule, dapsone, rifampicin rule, viral load times) texts re-read. Piperacillin-tazobactam 100 mg/kg three times a day, cefepime 50 mg/kg twice a day, 60 minutes (IAP Ch 28).
- Corrected: "under 20 kg, or under 6 years" to "and" (NACO Table 3.2.5). Telling the child "from 6, name by 10 to 12" to NACO steps 4 to 6, 7 to 11 and 12 years. "Rifampicin halves dolutegravir" to "lowers". Question `q-hcx-pro` no longer says 15 mg for all 12 weeks: nevirapine rises to 20 mg and zidovudine to 4 mg/kg at 6 weeks. No lopinavir syrup before 14 days added (NACO).
- Added: `b-hcx-stage` (WHO stages), `b-hcx-tpt` (isoniazid, NACO 2021 and `tb-child-ntep`), `b-hcx-lip`.
- UNCHECKED: whether NACO now supplies dolutegravir 10 mg under 20 kg. No NACO letter found; the note tells the reader to ask the ART centre. Also recalled, standard teaching: half of untreated infected infants die by 2 years; PCP peak 3 to 6 months; at most 4 g piperacillin and 2 g cefepime; antibacterial cover in PCP; stage examples; interstitial pneumonitis picture; immunoglobulin after measles contact.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-oral-thrush | https://pmc-oa-opendata.s3.amazonaws.com/PMC7151112.1/jof-06-00015-g001.jpg | Oral candidiasis: curdy plaques, and plaques on the palate in HIV (Figure 1) | Photo: J Fungi 2020;6(1):15, CC BY 4.0, via PMC | a5ce0180765ca1e7829e1a704f28d843a6b65ffb1331b637d4a5f8314f77037b | after `b-hcx-suspect`: Know thrush by eye, a trigger for an HIV test |
| paed-pcp-infant-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC7102488.1/CRIPE2020-5740304.001.jpg | Chest X-ray of an infant with Pneumocystis pneumonia, ground-glass haze (Figure 1) | X-ray: Case Rep Pediatr 2020;2020:5740304, CC BY 4.0, via PMC | 93382ee3da7bc07f1aca3578fdfda5cef93c96f36e949be79dc1384abec33691 | after `b-hcx-pcp`: Hazy lungs in a blue baby with a clear chest |
