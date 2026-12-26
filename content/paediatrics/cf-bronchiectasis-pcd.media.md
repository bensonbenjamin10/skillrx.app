# Media plan: The wet cough that never leaves: cystic fibrosis, PCD, bronchiectasis and the failing pancreas

- `h-cfb-wet`: none in this set. An algorithm carries the decision.
- `h-cfb-cf`: none in this set. Ages, sweat test, care and complications are tables.
- `h-cfb-other`: none in this set. A CT of the signet ring sign is in the adult bronchiectasis note.
- `h-cfb-panc`: none. Tests and doses are tables.

## Coverage map

- Cystic fibrosis (454): `h-cfb-cf`, `b-cfb-tbcase`, `b-cfb-india`
- Bronchiectasis (452): `h-cfb-wet`, `b-cfb-be`, `b-cfb-becare`
- Primary ciliary dyskinesia (455): `b-cfb-pcd` to `b-cfb-pcdcare`
- Disorders of the exocrine pancreas (397): `b-cfb-pi`
- Treatment of pancreatic insufficiency (398): `b-cfb-pert`, `b-q-cfb-pertq`
- Pancreatic function tests (396): `b-cfb-tests`
- Embryology, anatomy and physiology of the pancreas (395): `b-cfb-embryo`
- Left out: pancreatitis, cysts and tumours (their note in PLAN.md); lung transplant detail (medicine notes)

## Verify

Confirmed while building (26 Dec 2026):
- Protracted bacterial bronchitis: criteria, 2 weeks, 4 weeks if no cure, more than 3 episodes a year (IAP STG 2022, read). Co-amoxiclav 45 mg/kg/day (PMC7159066, PMC7172658).
- Sweat chloride 60 or more, 30 to 59, below 30: same as `medicine/cf-sweat-cftr`. F508del 19 to 56% in Indian series (PMC6813676).
- Indian infants: 56 with CF, 41% died, median age at death 5 months, oedema, anaemia and low albumin (PMC12452779).
- Dornase 2.5 mg daily, 7% saline 4 mL twice a day (PMC11576056). Salt one eighth and one quarter teaspoon, vitamin D (PMC9544449).
- Glucose tolerance test yearly from 10 years (PMC12957650). Tobramycin 300 mg twice a day in 28-day courses (PMC13664065); 10 mg/kg IV once a day as the usual start (PMC12406653).
- Enzyme starting doses and limits (PMC9862205, PMC10615098, PMC11866322). Faecal elastase below 200, not changed by enzymes (PMC13091941).
- Bronchiectasis in children: ratio 0.8 (PMC9125040), azithromycin 10 mg/kg three times a week, no dornase, minimum tests (PMC8753694), 6 months of macrolide for more than 1 admission or 3 or more flares (PMC8287136), 14 days for a flare (PMC12517041).
- PCD: nitric oxide 77 nL/min, from 5 years, CF excluded, ATS and ERS difference (PMC13047416). BESTCILIA 55% fewer flares (PMC13550063).

Reviewer (26 Dec 2026):
- Confirmed: azithromycin in CF 250 mg under 40 kg, 500 mg from 40 kg, 3 days a week (Saiman, JAMA 2003, PMID 14519709); same bands in PCD (BESTCILIA protocol, PMC4957315). A later CF trial split at 36 kg (PMID 20442386). Tobramycin 10 mg/kg once a day, maximum 660 mg, and ciprofloxacin 20 mg/kg twice a day, maximum 750 mg (TORPEDO-CF, PMC7606906, which allowed 15 mg/kg under 5 years). Modulators from 2 years, US, April 2023 (PMC12780327).
- Corrected: ceftazidime 50 mg/kg 8-hourly, "maximum 2 g" to "maximum 2 g, though some CF centres go to 3 g" (TORPEDO-CF used 3 g).
- Added: rule out other mycobacteria before azithromycin in CF; doses for PCD; Burkholderia row (standard teaching).
- UNCHECKED: co-amoxiclav 875 mg and azithromycin 500 mg (10 mg/kg) as maximum doses; insufficiency in about 85%; over 90% loss before fat in stool; 72-hour fat 7%; the rare syndromes; Burkholderia: standard teaching.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Co-amoxiclav 875 mg twice a day and azithromycin 500 mg: Perth Children's Hospital monograph.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-clubbing-child-hand | in library | Clubbing of the fingers (Figure 1) | Photo: JPGN Rep 2022;3(3):e234, CC BY 4.0, via PMC | e7e4cac5485552fb443af0b5e2f19170888b98e05769a20f9af7776b4fb7314b | after `b-cfb-pointers`: Clubbing in a child with a wet cough is a red flag |
| paed-cf-bronchiectasis-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13088845.1/13023_2026_4290_Fig2_HTML.jpg | Chest CT of two children with cystic fibrosis: bronchiectasis (Fig. 2) | CT: Orphanet J Rare Dis 2026;21(1):156, CC BY 4.0, via PMC | 71359d7269d09f8a6d3a0da856f309a9e400cd792aff76a064de47af0f94724e | after `b-cfb-be`: What wide, thick-walled bronchi look like |
| paed-kartagener-dextrocardia-xray | in library | Chest radiograph showing dextrocardia in Kartagener syndrome (Figure 1) | X-ray: Cureus 2025;17(8):e89960, CC BY 4.0, via PMC | c869eff262703dca4763dbbc29415fd0473d385e6bab196c9ade42dd463d45c4 | after `b-cfb-pcd`: Check the side marker, then the heart |
| paed-pcd-cilia-electron-microscopy | https://pmc-oa-opendata.s3.amazonaws.com/PMC12984594.1/diagnostics-16-00704-g001.jpg | Electron microscopy of cilia: four defects of primary ciliary dyskinesia (Figure 1) | Electron micrograph: Diagnostics 2026;16(5):704, CC BY 4.0, via PMC | 3dc20a1dff95516809ad5b0575e3f03b4e226fd36e3073a7745b5d80f0a0095d | after `b-cfb-pcdtest`: See the arms and the central pair that PCD lacks |
