# Media plan: infections in pregnancy (chapter 67, topic 1)

- `h-pi-think`: none. Serology is a table.
- `h-pi-virus`: none. Contact and doses are tables and text.
- `h-pi-bact`: picture `b-pi-toxo-image`: CT of congenital toxoplasmosis. Shows calcification and large ventricles.
- `h-pi-tropical`: none. Malaria drugs by trimester are a table.
- `h-pi-vacc`: none. Vaccines are a list or table.

## Coverage map (from knowledge of the chapter, not checked against print)
- Serology, scan signs, approach: `h-pi-think`.
- Rubella, CMV, varicella, parvovirus, Zika: `h-pi-virus`.
- Toxoplasma, listeria, group B streptococcus: `h-pi-bact`.
- Malaria, dengue: `h-pi-tropical`.
- Vaccines: `h-pi-vacc`.
- Left out: influenza, COVID-19 and tuberculosis care (chapter 54 note).

## Verify
Checked by the builder, 25 Dec 2026.

Confirmed:
- CMV: valaciclovir 8 g a day, 30% to 11%, kidney injury about 1% (PMC12842039, PMC13629586).
- Toxoplasma doses (PMC10689109).
- Varicella: aciclovir after contact, days 7 to 14 (PMC13515154).
- Group B streptococcus carriage 20.5%, Vellore (PMC11464403).
- Dengue and stillbirth, odds ratio 2.70 (PMC12703549).
- Malaria in India: quinine in the first trimester (PMC10114449; NCVBDC module 2025).
- Picture: downloaded, viewed, CC BY in the archive record, no names.

UNCHECKED (from memory):
- Parvovirus loss rate.
- Platelet limit for a spinal in dengue.
- Intrapartum vancomycin 20 mg/kg: one search found no open source to confirm it.

Reviewer pass, 25 Dec 2026 (different agent). These lines replace the builder lines above where they differ. A PMCID is the paper whose text was read.
- Confirmed: vancomycin 20 mg/kg every 8 hours, maximum 2 g, is the ACOG 797 dose (PMC9854597).
- Corrected: spinal in dengue. No dengue cut-off exists; general anaesthesia is preferred and 50,000 is accepted for caesarean (Indian Society of Critical Care Medicine 2024, PMC11369917). 70,000 is the general obstetric figure (SOAP, in PMC8390543).
- Corrected: amniocentesis for CMV from 17 weeks, and 8 weeks after infection (European consensus 2024, PMC10999471).
- Added: UK newborn varicella window, 7 days before to 7 days after, with IV aciclovir; late presenters start aciclovir after day 7 (UKHSA page read, gov.uk).
- Confirmed: parvovirus, excess loss 3 to 11%, hydrops 3 to 4% overall, 6 to 7% before 20 weeks (PMC11485125).
- Added: scrub typhus as a cause of fever with negative malaria tests.
- Picture: sha256 match. The case had microcephaly, so the caption now says so. The article XML says CC BY without a version number; 4.0 is UNCHECKED.
- UNCHECKED: whether India has moved to artemether-lumefantrine in the first trimester since the 2025 module; RSV vaccine licence in India; Zika outbreak years.

Fact check 25 Dec 2026: confirmed vancomycin 20 mg/kg every 8 hours, 2 g at most (PMC12792747); no dengue platelet limit for a spinal, standard obstetric limits apply and general anaesthesia is preferred (PMC11369917). India: the 2025 national module still says no artemisinin combination in the first 3 months; no later change found. WHO (10 September 2026) still advises artemether-lumefantrine.

## Pictures to import
| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| preginf-congenital-toxoplasmosis-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13733621.1/2590-7379-bio-46-04-7829-gf1.webp | Congenital toxoplasmosis: brain calcification and ventriculomegaly on CT (Figure 1) | CT: Biomedica 2026;46(4):525-9, CC BY 4.0, via PMC | 6721cf5a15875e629a8a1e9a726227ae1069ccdeffc39798afdc165fa3743b02 |
