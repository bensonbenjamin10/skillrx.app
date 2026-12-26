# Media plan: Type 1 diabetes and ketoacidosis in children

- `h-dka-see`: none. The diagnosis table carries it.
- `h-dka-dka`: none. The algorithm and the fluid table carry it.
- `h-dka-live`: none. The dose and target tables carry it.
- `h-dka-safe`: none. The low-glucose and screening tables carry it.

## Coverage map

- Diagnosis and types (Diabetes Mellitus): `b-dka-what`, `b-dka-four`, `b-dka-dx`, `b-dka-types`, `b-dka-stages`
- Ketoacidosis (Diabetes Mellitus): `b-dka-missed`, `b-dka-crit`, `b-dka-sev`, `b-dka-steps`, `b-dka-fluid`, `b-dka-insulin`, `b-dka-pot`, `b-dka-stop`, `b-dka-brain`, `b-dka-off`, `b-dka-hhs`
- Insulin and targets (Diabetes Mellitus): `b-dka-doses`, `b-dka-kinds`, `b-dka-bb`, `b-dka-inject`, `b-dka-target`
- Lows, sick days, screening (Diabetes Mellitus): `b-dka-low`, `b-dka-sick`, `b-dka-screen`, `b-dka-case`, `b-dka-india`
- Left out: pump settings (specialist clinic); type 2 diabetes in full (see obesity-metabolic).

## Verify

Confirmed while building:
- Fluid table, insulin rates, daily doses, basal share, sick-day changes, screening ages, syringe caps: MoHFW RBSK guidance 2026, text read.
- Potassium deficit, no insulin bolus, glucagon by weight: ICMR type 1 diabetes guidelines 2022, text read.
- The ICMR DKA workflow of 2022 prints an IV insulin bolus and bicarbonate at pH under 7.0. The note tells the reader not to use these in children.
- Mannitol 100 g and 3% saline 250 mL ceilings: Canadian Paediatric Society page.
- ISPAD 2024 targets: page read. ISPAD severity bands and hyperosmolar insulin rates: read as quoted in open-access papers.

Reviewer (26 Dec 2026):
- Confirmed: whole MoHFW 2026 fluid table, severity bands, insulin rates, potassium 3.5 mmol/L hold, low-glucose doses (text read again). Mannitol 0.5 to 1 g/kg, maximum 100 g, and 3% saline maximum 250 mL (Canadian Paediatric Society). MoHFW prints mannitol from 0.25 g/kg.
- The insulin bolus on the ICMR sheet: not for children. MoHFW 2026 and the Canadian page both say no bolus. The note is right to warn.
- ISPAD 2026: abstract only, still. It confirms venous pH above 7.30 for the hyperosmolar state and early basal insulin during the drip. The full text was not open.
- Corrected: shock bolus "20 mL/kg, repeat until good" to 10 to 20 mL/kg (at most 1 L), look again, up to 40 mL/kg (Canadian page; agrees with shock-sepsis-arrest-pals). MoHFW prints 60 minutes for this bolus. Correction rule 1,700 to 1,500 for regular and 1,800 for rapid insulin (MoHFW 2026).
- Sodium correction 1.6 and potassium 0.5 mmol/kg an hour agree with fluid-maintenance-electrolytes.
- Added: block `b-dka-stages` (PMC13714164, PMC13466525).
- UNCHECKED: ISPAD 2026 fluid rates, severity bands and brain-swelling doses; osmolality 320 (some print 330); self-injection from about 8 years; glucagon packs sold in India.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- ISPAD 2026 full text (December 2026) is open to subscribers only. Its abstract fits the note (hyperosmolar state from venous pH above 7.30). Doses stand on ISPAD 2022 and ICMR.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-acanthosis-neck | in library | Severe acanthosis nigricans of the neck (Figure 1) | Photo: Oxf Med Case Reports 2026;2026(10):omag199, CC BY 4.0, via PMC | f51e735b8344337ed4ec4b5f895b33aed0105d3e448a70730c48a2843a06f697 | after `b-dka-types`: The neck sign that helps tell type 2 from type 1 |
| paed-dka-cerebral-oedema-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13654779.1/fendo-17-1921269-g001.webp | CT of cerebral oedema in a child with diabetic ketoacidosis (Figure 1) | CT: Front Endocrinol 2026;17:1921269, CC BY 4.0, via PMC | 0bff4f65d30f32a35c9003b9e65a77df68eb5b0dd1450d884fb795ee0173b4f5 | after `b-dka-brain`: Lost sulci and slit ventricles on CT |
