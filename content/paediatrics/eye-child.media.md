# Media plan: The child's eye: vision checks, lazy eye, squint, red eye and cataract

- `h-eyc-see`: none. No pictures in this set; ages and cut-offs are a table.
- `h-eyc-lazy`: none. Squint types, lids and pupils are tables.
- `h-eyc-redh`: none. The red eye is an algorithm; causes and drugs are tables.
- `h-eyc-deep`: none. Lens, uvea and retina are taught in tables and a case.

## Coverage map

- Growth of the eye (658): `b-eyc-why`, `b-eyc-grow`
- Examination (659): `b-eyc-exam`
- Refraction and accommodation (660): `b-eyc-refr`, `b-eyc-cyclo`, `b-eyc-myopia`
- Disorders of vision, amblyopia, cerebral visual impairment (661): `b-eyc-amb`, `b-eyc-ambrx`, `b-eyc-late`, `b-eyc-cvi`
- Pupil and iris (662): `b-eyc-lid`
- Movement and alignment (663): `b-eyc-squint`, `b-eyc-nys`
- Lids (664): `b-eyc-lid`; lacrimal system (665): `b-eyc-nldo`
- Conjunctiva (666): `b-eyc-steps`, `b-eyc-neon`, `b-eyc-conj`; cornea (667): `b-eyc-corn`
- Lens (668): `b-eyc-lens`, `b-eyc-cat`; uvea (669): `b-eyc-uvea`; retina (670): `b-eyc-retina`
- Left to other notes: retinopathy of prematurity, glaucoma, optic nerve, orbit, injury (eye-rop-orbit-injury); retinoblastoma (solid-wilms-neuroblastoma-rb); xerophthalmia stages (vitdef-a-b-c-k-zinc); eye checks in arthritis (jia-sle-jdm)
- Left out: rare corneal and retinal dystrophies beyond a name, squint surgery technique
- Added at review: nerve palsies, Duane and Brown syndromes (663) `b-eyc-nerves`; white pupil (668, 670) `b-eyc-white`

## Verify

Confirmed while building:
- Amblyopia: 18 weeks of glasses, 2 hours of patching for 20/40 to 20/80, 6 hours for worse, weekend atropine 1% (AAO Preferred Practice Pattern 2022, full text read).
- Referral acuity by age 20/50, 20/40, 20/32 and two lines of difference (AAPOS, in PMC13522989). 20/32 is 6/9.5; the note says 6/9.
- Myopia: 120 minutes outdoors, progression above 0.5 dioptre a year as a risk marker, 0.01% approved by CDSCO, higher strengths off-label, taper (Indian national consensus, PMC10491088). 0.05% better than 0.01% in a Telangana trial (PMC12160068).
- Cataract surgery 6 to 8 weeks (one eye) and 6 to 10 weeks (both) (PMC12399275).
- Tear duct: about 90% open in year 1 (PMC12155872, PMC13202974); probing after 12 to 18 months (PMC13159615). Newer trials support massage as well as earlier probing (PMC13474092).
- Newborn conjunctivitis doses match `bact-rare` and `spiro-atypical`; cefotaxime 100 mg/kg when ceftriaxone cannot be used (PMC10818411). Aciclovir 20 mg/kg 8-hourly matches DOSES.md.
- Aciclovir 3% ointment 5 times a day (PMC13676806). Natamycin 5% hourly by day (PMC13667804). Horner syndrome and neuroblastoma (PMC10351587).
- RBSK 2.0 (2026, nhm.gov.in, read): condition list, free spectacles with NPCB & VI.
- RBSK 2017 text read: 320,000 blind children, half avoidable, torch and red reflex for every newborn.

Reviewer (26 Dec 2026):
- Confirmed: infantile esotropia surgery before 2 years (PMC12358726; PMC13524386 finds no clear effect on alignment). Ptosis surgery at 3 to 5 years (PMC13249991, blepharophimosis).
- Corrected: kidney ultrasound every 3 months in every child with aniridia and no family history, to only if WT1 is lost or not yet known, to age 8 (GeneReviews NBK1360).
- Corrected: cefotaxime in place of ceftriaxone also in marked jaundice. Newborn herpes: 14 or 21 days added (agrees with torch-congenital-infections). Vitamin A by age and three doses (DOSES.md for the amounts).
- Added: palsies of eye movement, the causes of a white pupil, trachoma (India free of it as a public health problem, 8 October 2024, agrees with `spiro-atypical`), phlycten, pyloric stenosis warning with macrolides.
- UNCHECKED: amblyopia in 2 to 3 of 100 children. Squint abnormal after 4 months. Drops for 5 to 7 days. Massage 5 to 10 strokes, 3 or 4 times a day. Saline washes every hour. Trachoma azithromycin 20 mg/kg, at most 1 g (standard WHO dose, page not opened). Vitamin A days 1, 2 and 14 (standard WHO schedule). All standard teaching.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Trachoma: azithromycin 20 mg/kg, at most 1 g: PMC6352373 (mass treatment programme).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-eyc-vernal | https://pmc-oa-opendata.s3.amazonaws.com/PMC10971875.1/life-14-00361-g001.jpg | Limbal vernal keratoconjunctivitis on slit lamp (Figure 1) | Slit-lamp photograph: Life (Basel) 2024;14(3):361, CC BY 4.0, via PMC | ae82aaeda9f6fb4dc79ffa2f12d1c470f69a777df94a9557f95c99843848a093 | after `b-eyc-conj`: Recognise the limbal form of vernal disease |
| paed-eyc-dendrite | in library | Slit-lamp photographs with fluorescein of HSV dendritic epithelial defects healing with antiviral therapy (Figure 4) | Slit-lamp photographs: J Clin Med 2026;15(22):8964, CC BY 4.0, via PMC | 02e1942e4b4990c63e345725dd28b4718cada061f123811f39f15afcecdd3fed | after `b-eyc-corn`: Recognise the dendritic ulcer |
| paed-eyc-cataract | https://pmc-oa-opendata.s3.amazonaws.com/PMC6915918.1/12881_2019_933_Fig2_HTML.jpg | Four forms of congenital cataract in four families (Figure 2) | Slit-lamp photographs: BMC Med Genet 2019;20:196, CC BY 4.0, via PMC | 13b9726746b641c6bc6d8cc9258c0931b9655cf6926e11c30e6c4744f23ba5c6 | after `b-eyc-lens`: Recognise congenital cataract |
