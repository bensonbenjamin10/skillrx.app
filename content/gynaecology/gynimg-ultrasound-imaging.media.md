# Media plan: imaging in gynaecology (Williams Gynecology, chapter 2)

- `h-gynimg-us`: none. Measurements and routes are tables.
- `h-gynimg-em`: `b-gynimg-et-img` (where the calipers go) and `b-gynimg-sis-img` (the cavity before and after fluid).
- `h-gynimg-other`: none. A hysterosalpingogram is in `infert-evaluation-couple`, uterine MRI in `mullanom-uterine-vaginal-anomalies`.
- `h-gynimg-adnexa`: none. No open-licence set of O-RADS pictures was found in the time allowed; the risk table carries it.
- `h-gynimg-law`: none. Law is text.

No active lesson.

## Coverage map

Written from knowledge of the subject, not from the book's text.

| Teaching point | Where |
| --- | --- |
| Routes, technique, normal uterus and ovary | `h-gynimg-us` |
| Endometrial thickness, saline sonography | `h-gynimg-em` |
| HSG, contrast sonography, 3D ultrasound, MRI, CT, X-ray | `h-gynimg-other` |
| Adnexal mass: IOTA, O-RADS ultrasound and MRI | `h-gynimg-adnexa`; ADNEX and RMI in `ovca-epithelial-management` |
| PCPNDT record rules | `h-gynimg-law` |
| Adenomyosis signs, fibroid types | `aub-palm-coein`, `pelvmass-fibroids-torsion-cysts` |
| Early pregnancy ultrasound | left out: obstetric notes |
| Uterine artery embolisation, focused ultrasound | left out: fibroid note |
| Ultrasound physics, thermal and mechanical index | left out: radiology teaching, light note |
| DXA | `wellwom-screening-visit` |

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| gynimg-endometrium-calipers | https://pmc-oa-opendata.s3.amazonaws.com/PMC12865526.1/UOG-67-241-g007.jpg | Double-layer measurement of endometrial thickness on ultrasound (Figure 5) | Ultrasound: Ultrasound Obstet Gynecol 2026;67(2):241-258, CC BY 4.0, via PMC | 5ba809d9d0e7991c854d7213681c4336ff9d6036a0b545991c202648004ce464 |
| gynimg-sis-before-after | https://pmc-oa-opendata.s3.amazonaws.com/PMC12865526.1/UOG-67-241-g011.jpg | Non-linear endometrial midline before and after fluid instillation (Figure 6) | Ultrasound: Ultrasound Obstet Gynecol 2026;67(2):241-258, CC BY 4.0, via PMC | 0801290cbc106570e682113221707f0d848578262db9d5c93959adf62044cbb8 |

## Verify

Builder's check, 25 Dec 2026. "Read" means the source or a summary of it was read; "recalled" means not.

1. Read: ISUOG 2026 (PMC12865526): how to measure, "non-measurable", proliferative-phase timing, thin at 4 mm or less, alarm features and two or more to investigate, no tamoxifen scans, contraindications to saline sonography (including hydrosalpinx), British Menopause Society 4 mm and 7 mm on HRT.
2. Read: 11 mm without bleeding, risk about 6.7% (PMC13888874, PMC13397630, quoting Smith-Bindman 2004 and SOGC); cycle thickness 1 to 4, 5 to 11, up to 16 mm (PMC13888874).
3. Read: O-RADS ultrasound risk bands (PMC13804212); O-RADS MRI 2 under 0.5% (PMC13292438). Recalled: MRI scores 3, 4, 5 at about 5, 50, 90%; the example lesions and actions in the ultrasound table.
4. Read: PCPNDT rule 9 (2 years), rule 7 (5 years); section 23 penalty and "mandatory" Form F in the Supreme Court judgment of 23 Feb 2026 (LiveLaw copy); Form F for pregnant patients (PMC3498636). The holding of the 2026 case beyond Form F was not read. Recalled: report by the 5th.
5. Recalled: normal uterine and ovarian sizes (books differ), saline 5 to 20 mL, HSG days 6 to 11, H2Oil 39.7% against 29.1%, doxycycline for 5 days, IOTA simple rules wording, probe frequencies.
6. ACOG 2026 on postmenopausal bleeding matches `aub-palm-coein`.

### Review, 25 Dec 2026 (different agent)

- Confirmed: O-RADS ultrasound categories and actions (Radiopaedia, University of Toronto slides, RSNA 2025 note on the 2022 version; the ACR PDF would not open). PCPNDT report by the 5th of the next month: rule 9(8), quoted in the Supreme Court judgment of 23 Feb 2026, para 32.3; rule 9(6) 2 years, rule 7 5 years, section 23 penalties (same judgment), notice in English and local language (Rules text). FOGSI 2019: proviso to section 4(3), contravention "unless contrary is proved" (same judgment). In 2026 the Court let the prosecution go on and gave no view on guilt. ISUOG alarm features and contraindications (PMC12865526). H2Oil 39.7% (PMC11224778). Both pictures downloaded, looked at, sha256 match, CC BY 4.0, no names on them.
- Corrected: O-RADS 2, 3, 4 and 5 examples; O-RADS 3 now allows a repeat scan within 6 months; frozen pelvis and cervical infection added to saline contraindications; uterine depth, and length after the menopause (3.5 to 7.5 cm, Radiopaedia).
- Removed: "on the day" for Form F (not in the Rules text read).
- UNCHECKED: ovarian volumes by age; parous uterine size; O-RADS MRI scores 3 to 5; probe frequencies.
