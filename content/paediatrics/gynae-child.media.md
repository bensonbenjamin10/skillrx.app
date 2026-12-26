# Media plan: Gynaecology in the child and teenager: discharge, bleeding, periods and the breast

- `h-gch-small`: none. Causes are tables with an algorithm. No genital pictures of children.
- `h-gch-period`: none. Cut-offs and treatment are tables.
- `h-gch-breast`: none. Findings by age are a table. No pictures of minors.
- `h-gch-special`: none. Counselling, law and WHO types in words.

## Coverage map

- History and examination (585): `b-gch-exam`
- Vulvovaginitis (586): `b-gch-why`, `b-gch-vv`; prepubertal bleeding (587): `b-gch-bleed`, `b-gch-bleedalgo`
- Breast (158, 588): `b-gch-br`, `b-gch-bud`
- Menstrual disorders (159): `b-gch-norm`, `b-gch-amen`, `b-gch-dys`, `b-gch-hmb`, `b-gch-aura`
- PCOS and hirsutism (589): `b-gch-pcos`, `b-gch-pcosrx`
- Neoplasms and HPV (590): `b-gch-neo`
- Vulvovaginal and Mullerian anomalies (591): `b-gch-lab`, `b-gch-mull`, case `b-gch-case`
- Special needs (592): `b-gch-dis`; genital mutilation (593): `b-gch-fgm`, `b-gch-fgmdo`
- Left out: precocious and delayed puberty (puberty note); care after assault (abuse note); full HPV schedule (vaccine note)

## Verify

Confirmed while building:
- Vulvovaginitis, urethral prolapse, labial adhesion, imperforate hymen, foreign body: same doses and times as the gynaecology puberty note. Haematocolpos with retention and back pain (PMC7968913).
- PCOS in teenagers, metformin at most 2 g, spironolactone 25 to 100 mg: same as the gynaecology PCOS note (2023 guideline).
- Heavy bleeding: pill every 6 to 8 hours, 30 to 50 micrograms, norethisterone 5 to 10 mg (AAFP summary of the ACOG 2019 opinion, read); three times a day for 7 days as in the gynaecology bleeding note; tranexamic acid from DOSES.md. The IAP STG gives older 50 microgram pill courses, not used here.
- Period pain doses (IAP STG 2022 and the gynaecology pain note). Fibroadenoma over 5 cm (PMC11537988, PMC9575372).
- RPwD Act section 10(2) wording (quoted in Indian J Med Ethics, ijme.in). Genital cutting: no separate Indian law, hearing in 2026, judgment reserved 14 May 2026 (Equality Now and press; the ruling was not found).
- WHO types I to III (PMC13662993). HPV doses and campaign: the vaccine note.

Reviewer (26 Dec 2026):
- Supreme Court on genital cutting: judgment reserved 14 May 2026; a ruling was expected by 18 December (thefederal.com, 26 Nov 2026). No report of a judgment was found, so the note says only that. No separate Indian law (Equality Now, May 2026).
- Confirmed: pad every 3 to 4 hours, period pain doses (IAP STG 2022: ibuprofen 400 mg, mefenamic acid 500 then 250 mg); pad soaked every 1 to 2 hours and 90-day gap (gynaecology puberty note); HPV one dose at 9 to under 15 years, three from 15 (IAP 2025, vaccine note).
- POCSO reporting agrees with abuse-pocso-violence.
- Added: periods that stop and premenstrual syndrome (`b-gch-amen`; functional hypothalamic amenorrhoea, PMC13706801); breast infection in a teenager.
- Reworded: type I is "most often" described in India.
- UNCHECKED: ibuprofen 400 mg from about 40 kg (10 mg/kg); newborn mastitis care; timing of breast surgery; DMPA caution in girls who cannot walk; Menstrual Hygiene Scheme details; whether the Supreme Court has ruled.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-haematocolpos-usg | https://pmc-oa-opendata.s3.amazonaws.com/PMC13071141.1/CCR3-14-e72482-g003.jpg | Haematocolpos from imperforate hymen, ultrasound (Figure 2) | Ultrasound: Clin Case Rep 2026;14(4):e72482, CC BY 4.0, via PMC | d52d4d1cc50869e3358a8772b0b8ad09411376280ffded7207054ceb84f6509e | after `b-gch-lab`: Shows the belly mass without any genital photograph |
| paed-double-uterus-usg | https://pmc-oa-opendata.s3.amazonaws.com/PMC12702527.1/cureus-0017-00000096788-i02.jpg | Two uterine cavities on ultrasound in an adolescent (Figure 2) | Ultrasound: Cureus 2025;17(11):e96788, CC BY 4.0, via PMC | 1683331c675e17f4e7c85afb14acd7e59ae10a0953f3436becd30e909f6c30e2 | after `b-gch-mull`: Matches the blocked half vagina text |
| paed-ovarian-torsion-usg | https://pmc-oa-opendata.s3.amazonaws.com/PMC13332182.1/cureus-0018-00000110206-i01.jpg | Ovarian torsion in a premenarchal girl, ultrasound (Figure 1) | Ultrasound: Cureus 2026;18(6):e110206, CC BY 4.0, via PMC | 862ad33dafa794e0ad2250168ba0d29816bfe733933574b126be103f5aaab55c | after `b-gch-neo`: The emergency in this block |
| paed-fibroadenoma-usg | in library | Breast ultrasound of a myxoid fibroadenoma (Figure 1) | Ultrasound: Cureus 2026;18(7):e112353, CC BY 4.0, via PMC | 5131ca71d900603f33c224b597cf3ca23020a8c7fa1247bac0d9fce4115e6d26 | after `b-gch-br`: Teen lump row; scan, not a photograph |
