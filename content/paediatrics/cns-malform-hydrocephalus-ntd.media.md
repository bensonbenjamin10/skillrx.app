# Media plan: Big head, odd head, open spine: hydrocephalus, spina bifida and the child's spinal cord

- `h-chn-head`: none. Head shapes are compared in tables; no picture in this set.
- `h-chn-hydro`: none. Signs, causes and operations are tables.
- `h-chn-ntd`: none. Lesion types and levels are tables.
- `h-chn-cord`: none. Cord patterns are a table.

## Coverage map

- Congenital anomalies of the central nervous system (631): `b-chn-size`, `b-chn-steps`, `b-chn-synos`, `b-chn-malf`, `b-chn-flow` to `b-chn-teach`, `b-chn-folate`
- Deformational plagiocephaly (632): `b-chn-flat`, `b-chn-tummy`
- Meningomyelocele (754): `b-chn-types` to `b-chn-teth`
- Spinal cord disorders (646): `b-chn-dimple`, `b-chn-cordt`, `b-chn-shock`
- Left out: ventricular widening after a preterm bleed (nbrain-hie-ivh-seizures); repair before birth in detail (fetus-growth-intervention); raised pressure and headache in full (raisedicp-headache-stroke in PLAN.md); neuromyelitis optica and MOG disease (neurocut-movement-demyel in PLAN.md)

## Verify

Confirmed while building:
- Flat head: clinical diagnosis, no CT, repositioning works in nearly all, helmets faster in marked cases, no soft pillow (Congress of Neurological Surgeons 2016, PubMed 27776086 and 27776087).
- Acetazolamide, furosemide not recommended after a preterm bleed (PubMed 25988778). Shunt survival 62% at 1 year (PMC13136215). Shunt infection 11% and germs (PMC10848219).
- Before-birth repair lowers shunts (MOMS, PMC3770179); 40% against 82% is in fetus-growth-intervention. Closure within 48 hours: evidence weak (PubMed 31418041).
- Bladder pressure of 40 cm of water, early catheterisation, oxybutynin first line (EAU-ESPU 2026, PMC13136771). Oxybutynin dose agrees with uti-vur-puv.
- Simple dimple definition (PMC6382965). Latex sensitisation (PMC10779698).
- Methylprednisolone 30 mg/kg/day for 5 days in myelitis (PMC13010514). 3% saline 3 mL/kg, at most 250 mL (DOSES.md).
- Folic acid 400 micrograms; 4 to 5 mg after an affected baby; MRC trial 72%: same as preconc-preconception-care. India 9.46 per 1,000 births (PMC11579090).
- Prone or side position for the sac: IAP neonatal resuscitation STG 2022.

Reviewer (26 Dec 2026):
- Confirmed: 82% shunted after closure at birth in MOMS (PMC13802853, PMC9948058); lower in some later series (64% in a mixed group, PMC13242389), so the note now names the trial. Most shunt infections within 6 months (PMC13437215). Walking by level, in children at 3 years: L3 37.5%, L4 88.9%, L5 and S1 100% (PMC10789323). Chiari I 5 mm (PMC13764525). Spinal ultrasound to 3 to 6 months (PMC12103315, PMC8358506). Methylprednisolone 20 to 30 mg/kg/day, at most 1 g, 3 to 5 days (PMC12962430). Neural tube defect on the RBSK list (UP National Health Mission page).
- Corrected: helmet start, 4 to 8 months to 4 to 6 months, little gain after 12 (PMC13542393, PMC11190809).
- Added: `b-chn-antenatal` (lemon and banana signs, PMC13532143; alpha-fetoprotein at 15 to 20 weeks, 2.5 MoM, PMC13206102); vein of Galen malformation in the newborn causes.
- UNCHECKED (standard teaching): ETV success by age and cause (age matters most, PMC8556790; no figure given); head growth rates; minutes of tummy time; walking as an adult by level; closure by 72 hours at the latest.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-chn-sagittal | https://pmc-oa-opendata.s3.amazonaws.com/PMC13156180.1/381_2026_7289_Fig4_HTML.jpg | 3D CT of sagittal synostosis before and after surgery (Figure 4) | 3D CT: Childs Nerv Syst 2026;42(1):211, CC BY 4.0, via PMC | b58f01fc8412b02d28dc323af8b0bb8abafbe5211eecf9876a766bf5b00df828 | after `b-chn-synos`: Recognise the skull of sagittal synostosis |
| paed-chn-etv | https://pmc-oa-opendata.s3.amazonaws.com/PMC13108065.1/reports-09-00122-g003.jpg | MRI of aqueduct stenosis before and after endoscopic third ventriculostomy (Figure 3) | MRI: Reports (MDPI) 2026;9(2):122, CC BY 4.0, via PMC | 50a522233602735e978acfd809ab3b2c34f34d3dd160b6480575eee0175092ab | after `b-chn-treat`: See obstructive hydrocephalus and a working ETV |
| paed-chn-banana | https://pmc-oa-opendata.s3.amazonaws.com/PMC5496971.1/381_2017_3442_Fig7_HTML.jpg | Banana sign compared with a normal cerebellum on fetal ultrasound (Figure 7) | Ultrasound: Childs Nerv Syst 2017;33(7):1125-1141, CC BY 4.0, via PMC | 18d16f2da6cb135ef1e15f5f1361c1ce8284befe5509786a08b81842ef7d6743 | after `b-chn-antenatal`: Recognise the antenatal sign of open spina bifida |
