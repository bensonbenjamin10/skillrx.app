# Media plan: Adrenal disease and the baby whose sex is not clear: CAH, crisis and DSD

- `h-cad-baby`: none. First steps are an algorithm; a picture of a baby's genitals is not used in this set.
- `h-cad-crisis`: none. Enzyme blocks, crisis steps and doses are tables.
- `h-cad-life`: none. Doses and sick day rules are tables.
- `h-cad-more`: none. Comparisons and tumours are tables.

## Coverage map

- Congenital adrenal hyperplasia (616): `b-cad-phys` to `b-cad-ohp`, `b-cad-dose`, `b-cad-target`, `b-cad-sick`
- Physiology of the adrenal gland (614): `b-cad-phys`
- Adrenocortical insufficiency (615): `b-cad-crisisrx`, `b-cad-sick`, `b-cad-dark`, `b-cad-iatro`
- Adrenocortical, virilising and feminising tumours (617, 618): `b-cad-tum`
- Cushing syndrome (619): `b-cad-cush`, `b-cad-cushtest`
- Primary aldosteronism (620): row in `b-cad-tum`
- Phaeochromocytoma (621): row in `b-cad-tum`, `b-cad-phaeo`
- Disorders of sex development (628): `b-cad-think` to `b-cad-care`
- Left out: surgical technique for the genitals; glucocorticoid resistance (rare); prenatal dexamethasone (research only)

## Verify

Confirmed while building:
- Hydrocortisone 10 to 15 mg/m2 a day in 3 doses, fludrocortisone 50 to 200 mcg, salt 1 to 2 g a day in infancy, crisis dose 25, 50 or 100 mg by age, visits every 3 then 4 months, testis ultrasound, 75% salt-wasting, both testes missing needs CAH excluded, cortisol cut-off 14 to 18 mcg/dL (PMC6456929, Endocrine Society 2018, full text read).
- Crisis: 50 to 100 mg/m2, saline 20 mL/kg up to 60 mL/kg in 1 hour, fever above 38 C double and above 39 C triple, about 8 mg/m2 a day in other primary failure (PMC4880116). The 2018 CAH guideline starts sick dosing at 38.5 C.
- Hydrocortisone in high dose replaces fludrocortisone for the crisis (PMC9968740). ACTH test doses by age (PMC11730092).
- 17-OHP 2 and 10 ng/mL cut-offs (PMC13073747). Crinecerfont from 4 years, 25, 50 or 100 mg twice daily (PMC13368368).
- Steroid courses under 3 to 4 weeks need no taper (PMC11180513). Fluticasone 500 mcg a day and suppression (PMC13580634).
- Germ cell tumour risk: 15 to 35% in dysgenesis with Y material (PMC12654113); complete androgen insensitivity in childhood 0.8 to 2% (PMC13619930).
- Phaeochromocytoma: phenoxybenzamine and doxazosin doses, sustained high pressure in 60 to 90% (PMC5508015); 60 mg a day limit (PMC11844699). Under 5 years Cushing syndrome is adrenal (PMC12602608).
- CAH 1 in 5,762 in the ICMR study (quoted in PMC13677869). Tamil Nadu order, 13 August 2019: summary page of the Centre for Law and Policy Research read, not the order itself.
- Dextrose 2 mL/kg and calcium gluconate from DOSES.md. The Endocrine Society writes 5 to 10 mL/kg of 10% dextrose; DOSES.md rules.

Reviewer (26 Dec 2026):
- Confirmed: clitoris over 10 mm (PMC12405797, PMC11452763); repeat one vomited dose, then inject (PMC11749882); taper target 8 to 10 mg/m2 a day of hydrocortisone, and prednisolone 2.5 mg/m2 equal to hydrocortisone 10 (PMC13481571); ACTH test doses (PMC11730092).
- Tamil Nadu order, 13 August 2019, with the life-threatening exception: two independent summaries agree (Centre for Law and Policy Research; Human Rights Watch, 29 August 2019). The order itself was not opened.
- Corrected: 17-OHP "after 24 to 48 hours" to "from day 3", as in urol-genital-child. ECG "if above 6.5" to an ECG in every crisis; calcium if the ECG changes or potassium is 6.5 or more, as in aki-ckd-hus. Added: avoid insulin.
- Overnight dexamethasone in a small child: sources differ (10 mcg/kg Scottish group, 15 mcg/kg PMC13096934, 1 mg British protocol), so no figure is given.
- Added: block `b-cad-prader` (Prader stages; when to treat non-classic disease).
- UNCHECKED: tripling until 24 hours after the fever; peak cortisol of 14 to 15 with new assays beyond the 14 to 18 range in PMC6456929; low-dose steroid in remediable aldosteronism; wording of the Prader stages.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-cah-uterus-us | https://pmc-oa-opendata.s3.amazonaws.com/PMC12968897.1/cureus-0018-00000103140-i02.jpg | Pelvic ultrasound: uterus behind the bladder in an infant with CAH (Figure 2) | Ultrasound: Cureus 2026;18(2):e103140, CC BY 4.0, via PMC | 871f696d422c6e1752b05297ffcb728c54765daf7f96de36a1490b818106e750 | after `b-cad-uterus`: The one scan that answers 'is there a uterus?' |
| paed-adrenoleukodystrophy-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC11550647.1/gr3.jpg | Brain MRI of cerebral adrenoleukodystrophy in a boy of 7 years (Figure 3) | MRI: Radiol Case Rep 2025;20(1):414-8, CC BY 4.0, via PMC | b47ca9da34812915d671aaceb227ace574e49aa310bb27b3fd01d2d190836f5e | after `b-cad-dark`: The brain pattern that joins Addison disease to a failing gait |
| paed-adrenocortical-tumour-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12671536.1/cureus-0017-00000095946-i01.jpg | CT of a left adrenocortical carcinoma in a 4-year-old (Figure 1) | CT: Cureus 2025;17(11):e95946, CC BY 4.0, via PMC | 737cde1d0e8df42fce65af9c57f642c8cccf86b209ac96a0f52e0816838245f0 | after `b-cad-tum`: What fast virilisation in a small child can hide |
