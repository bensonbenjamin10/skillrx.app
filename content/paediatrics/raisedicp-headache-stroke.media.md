# Media plan: Headache, stroke and raised brain pressure in a child

- `h-rhs-head`: none. Types, red flags and doses are tables; no picture in this set.
- `h-rhs-iih`: none. A disc photograph would help; none in this set.
- `h-rhs-stroke`: none. Causes and treatments are tables; thin-slice CT of mineralising angiopathy would help later.
- `h-rhs-icp`: none. The steps are an algorithm.

## Coverage map

- 635 Headaches: `b-rhs-sort` to `b-rhs-prevhow`
- 645 Idiopathic intracranial hypertension: `b-rhs-iihwhat` to `b-rhs-iihrx`
- 641 Pediatric stroke: `b-rhs-strwhat` to `b-rhs-case`. Sinus clots in one line and one row (full teaching in `thrombosis`); sickle stroke agrees with `thal-sickle`
- 642 CNS vasculitis: `b-rhs-vasc`
- 82 Neurologic emergencies: `b-rhs-icpwhy` to `b-rhs-lp`
- 83 Brain death: `b-rhs-bd`, `b-rhs-bdq`, `b-rhs-india`
- Left out: status epilepticus (`seiz-febrile-status-epilepticus`), brain tumours (`cnstum-child`), newborn stroke (`nbrain-hie-ivh-seizures`), head injury (`trauma-burn-drown-cold`)

## Verify

Confirmed while building:
- IAP STG 2022 paediatric headache read: SNOOPY, no routine imaging, 2 to 72 hours, triptan 6 a month, painkillers 3 headaches a week, flunarizine 5 to 10 mg, 8 to 12 weeks, sumatriptan not approved in children.
- Rizatriptan 5 mg under 40 kg, 10 mg from 40 kg (PMC13653808). Topiramate max 100 mg/day, amitriptyline max 1 mg/kg/day usually 50 mg (PMC13217189, PMC8877535). CHAMP placebo response 61% (PMC13655850). Fremanezumab FDA approval (PMC13031235). Ibuprofen, propranolol, cyproheptadine and ondansetron as in DOSES.md and ger-vomiting-pain-constipation.
- IIH: 25 and 28 cm (PMC13703695, PMC13708237). Acetazolamide 15 to 25 mg/kg/day, max 2 g child, 4 g adolescent (PMC13708237).
- Stroke: AHA/ASA 2026 alteplase 28 days to 18 years within 4.5 hours, thrombectomy from 6 years within 6 or 6 to 24 hours (newsroom.heart.org, epocrates summary). Alteplase 0.9 mg/kg max 90 mg (Texas Children's guideline 2026). Aspirin 5 mg/kg max 300 mg, then 1 mg/kg max 75 mg (RCPCH, quoted by Alder Hey and Texas Children's). Enoxaparin as in thrombosis. HbS below 30% and Hb not above 10 as in thal-sickle.
- Mineralising angiopathy (PMC6613412, PMC6515775). TB meningitis as leading infective cause (PMC13469770).
- Pressure: CPP 40, ICP under 20, 3% saline range 2 to 5 mL/kg (PMC9082122). 3 mL/kg max 250 mL and mannitol 0.25 to 0.5 g/kg as in men-encephalitis-acute and cnstum-child. PaCO2 35 to 40, SpO2 92 to 99%, sodium below 160 (IAP STG traumatic brain injury).
- Brain death 2023 rules: guidelinecentral.com summary of the consensus. Indian Form 10 wording and the 24 and 12 hour advice: mohanfoundation.org protocol page.

Reviewer (26 Dec 2026):
- Confirmed: rizatriptan with propranolol, 5 mg from 40 kg and none below (US label, FDA 2019). Hemicraniectomy within 48 hours and aspirin doses (RCPCH, as quoted by Alder Hey 2024). Alteplase and clot removal ages and times (AHA newsroom, 26 Jan 2026). Sodium 140 to 150, below 160 with 3% saline (IAP STG traumatic brain injury). Vasculitis: cyclophosphamide monthly for 6 months, then mycophenolate (PMC13222824, PMC9895965). Indian 24 and 12 hour gaps for children (ISCCM 2024, PMC11369920); 6 hours and the four-doctor board (PMC6081203). Raised pressure doses agree with men-encephalitis-acute and cnstum-child; propranolol agrees with DOSES.md.
- Confirmed: nearly half of childhood strokes are bleeds (PMC13474219).
- Corrected: apnoea test now also needs pH below 7.30 (MSD Manual table of the 2023 consensus). Mannitol "not if BP is low" (IAP). Aspirin row: flu and chickenpox vaccines.
- Added: `b-rhs-status`, hospital treatment of a prolonged migraine: metoclopramide 0.15 mg/kg max 10 mg, ketorolac 0.5 mg/kg max 30 mg (Canadian Paediatric Society; PMC12283287).
- UNCHECKED: THOTA Form 10 itself (official copies refused), so "shall increase in children and infants" rests on the MOHAN page. GCS fall of 2 as a trigger.
- Not used: the IAP traumatic brain injury STG prints 3% saline 1 to 3 mL/kg with "maximum 25 mL", probably a misprint for 250 mL.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-rhs-aura | in library | Airy's 1870 drawings of an expanding migraine fortification spectrum (Figure 1) | Drawing: Vision (Basel) 2021;5(4):54, CC BY 4.0, via PMC | c1f1432878174f8f7f8160694aa5975d43b133d488e1b1a58835ee9426201563 | after `b-rhs-types`: Recognise a migraine aura from a drawing |
| paed-rhs-moyamoya | https://pmc-oa-opendata.s3.amazonaws.com/PMC8864689.1/rb-55-01-0031-g01.jpg | Moyamoya disease on MR angiography, vessel wall MRI and catheter angiography (Figure 1) | MRI and angiography: Radiol Bras 2022;55(1):31-37, CC BY 4.0, via PMC | 9880947b2ab1cdb2b95003b7470745d9aa1c0cdfe4af4ba5935d48ced7eb3393 | after `b-rhs-cause`: Recognise the puff of smoke |
| paed-rhs-fca | https://pmc-oa-opendata.s3.amazonaws.com/PMC11586082.1/cureus-0016-00000072390-i03.jpg | MR angiogram of a narrowed middle cerebral artery after chickenpox (Figure 3) | MR angiography: Cureus 2024;16(10):e72390, CC BY 4.0, via PMC | 42f91db96f10fe39dc20f8e04efaffa50d70a3833d926ada7a5046c63292f168 | after `b-rhs-vasc`: Recognise arteriopathy after chickenpox |
