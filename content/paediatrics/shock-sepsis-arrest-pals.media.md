# Media plan: The collapsing child: triage, shock, sepsis and cardiac arrest

- `h-sh-look`: no picture. Mask hold is a drawing wanted.
- `h-sh-shock`: photo `b-sh-purpura-img`. Bone needle site is a drawing wanted.
- `h-sh-cpr`: ECG `b-sh-vf-img`, photo `b-sh-compress-img`.
- `h-sh-fast`: ECG `b-sh-svtecg-img`.

## Coverage map

- Triage (chapter 78): `b-sh-tri`, `b-sh-vitals`, `b-sh-etat`
- Kinds of shock, sepsis, fluids, vasoactive drugs, antibiotics (chapter 85): `b-sh-types` to `b-sh-dengue`
- Arrest, CPR, post-arrest care, fast and slow rhythms (chapter 79): `b-sh-arr` to `b-sh-svtrx`
- Left out: airway obstruction and choking, anaphylaxis in full, ventilation (own notes in PLAN.md)

## Verify

Confirmed while building:
- Surviving Sepsis children 2026 read. PALS 2025 arrest and tachycardia algorithms read on cpr.heart.org (doses, energies, ratios, causes). Post-arrest and diastolic targets: PALS 2025 page.

Reviewer (25 Dec 2026)

Confirmed:
- Fluid volumes, antibiotic times, no etomidate, balanced fluid, crystalloid before albumin, peripheral start, vasopressin, SpO2 88 to 92%: Surviving Sepsis children 2026.
- Arrest and SVT doses and energies: AHA PALS 2025 arrest and tachycardia algorithms. Diastolic and post-arrest targets: AHA PALS 2025 text.
- Atropine 0.02 mg/kg, least 0.1 mg, at most 0.5 mg a dose; adrenaline at most 1 mg; CPR below 60: AHA PALS 2025 bradycardia algorithm and the writing group's reply on atropine.
- Adrenaline and noradrenaline from 0.05 to 0.1 microgram/kg/min: PMC10169116.
- FEAST 10.6% (albumin bolus), 10.5% (saline bolus), 7.3% (no bolus) at 48 hours: PubMed 21615299.
- Phoenix lactate above 5 mmol/L: PMC13433706 (gives the lactate and drug points).
- Heart and breathing rates from 1 month: San Francisco EMS table 2025. Its infant upper heart rate is 190; the note keeps 180.
- Ceftriaxone 50 mg/kg every 12 hours (100 mg/kg/day), newborn ampicillin with cefotaxime or an aminoglycoside: IAP STG 2022 meningitis. Doxycycline 2.2 mg/kg twice a day, 100 mg from 40 kg: IAP STG 2022 rickettsial disease.

Corrected:
- Dengue shock: "10 to 20 mL/kg over an hour or less" to 10 mL/kg over 1 hour (normal BP) or 20 mL/kg over 15 minutes (low BP): ICMR STW dengue in children. CDC 2024 gives 20 mL/kg over 15 to 30 minutes in both.
- Hydrocortisone "only if fluid and drugs fail" to: evidence unsettled in that group, always in adrenal failure (SSC 2026).
- Under 1 month: cefotaxime alone to ampicillin with gentamicin or with cefotaxime.
- Newborn heart rate upper limit 200 to 205. SpO2 88 to 92%: "on a ventilator" to "after resuscitation", not after cardiac arrest.
- Amiodarone: later doses at most 150 mg. Diastolic target row added. Triage signs: breathing difficulty and urgent referral added.

Removed: nothing.

UNCHECKED (standard teaching, not opened):
- Hydrocortisone 50 to 100 mg/m2/day (only a 50 mg/m2/day trial and definition seen, PMC11676778); ceftriaxone limit of 4 g a day; newborn breathing rate 30 to 60; ice for 15 seconds; verapamil in infants; WHO triage list; F-IMNCI.

Settled after the review (26 Dec 2026), so no longer UNCHECKED: hydrocortisone 50 to 100 mg/m2/day (PMC11676778); ceftriaxone limit of 4 g a day (IAP STG 2022, enteric fever).

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Ice to the face for 15 to 30 seconds: Royal Children's Hospital Melbourne.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-meningococcal-purpura | in library | Non-blanching petechiae and purpura on the leg and arm in suspected invasive meningococcal disease (Figure 1) | Photographs: Clin Case Rep 2026;14(7):e73144, CC BY 4.0, via PMC | 6d603b7ca7a72f8cddef10ecd7f5b4220aa032ee29440282d435b637818d3ef8 | after `b-sh-phoenix`: The rash that should start antibiotics within minutes |
| paed-vf-strip | in library | Ventricular fibrillation recorded by emergency medical services (Figure 1) | ECG: Cureus 2026;18(7):e112463, CC BY 4.0, via PMC | 9f20e6be1c3ff7e1bb3eeebbd29667dc8dd1dc5ffdd0c7302da9a507104a4d76 | after `b-sh-arr`: Tell a shockable rhythm from the rest |
| paed-infant-compression-techniques | https://pmc-oa-opendata.s3.amazonaws.com/PMC11940949.1/children-12-00346-g001.jpg | Three infant chest compression techniques on a manikin (Figure 1) | Photographs: Children (Basel) 2025;12(3):346, CC BY 4.0, via PMC | 8038b8cbab9b3321978a3ab3c8c8da6f63769767d63fba46079dd44673437d60 | after `b-sh-cprq`: Hand position for infant compressions |
| paed-svt-newborn-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC13788927.1/cureus-0018-00000118364-i01.webp | ECG of supraventricular tachycardia in a newborn, over 300 a minute (Figure 1) | ECG: Cureus 2026;18(10):e118364, CC BY 4.0, via PMC | 4e69317e390304e7e11d6c0152f2c5e04b706a98d152edd79fbecac2e8b80629 | after `b-sh-svt`: Fixed rate, narrow QRS, absent P |

## Deepened 26 Dec 2026

- Opening (`b-sh-intro`, before the first heading): what a collapsing child is and what the reader can do afterwards.
- `h-sh-look`: examination by hand (`b-sh-hands`), why BP stays normal (`b-sh-comp`), bag and mask step by step (`b-sh-bvm`, `b-sh-bvmsteps`), card `c-sh-15`.
- `h-sh-shock`: what shock and sepsis are (`b-sh-def`, `b-sh-sepsis`), first hour (`b-sh-hour`), bone needle (`b-sh-io`, `b-sh-iosteps`), a worked set of orders for a 16 kg child (`b-sh-exam4`, `b-sh-orders`), why and how a vasoactive drug is started in a peripheral vein (`b-sh-vaso`, row `r-vein`).
- `h-sh-cpr`: why CPR works and why children need breaths (`b-sh-cprwhy`), the rhythms explained (`b-sh-rhythms`), giving a shock (`b-sh-shockhow`), running the team (`b-sh-team`), adrenaline strength (`b-sh-adrwhy`), after the arrest (`b-sh-postwhy`).
- `h-sh-fast`: sinus or SVT (`b-sh-fastwhy`), slow pulse (`b-sh-slowwhy`). SVT steps in full are in `arrhythmia-svt-syncope`.
- `segments` taken off the drug, antibiotic, post-arrest and SVT tables: they hold safety points.
- Length is above the target of 3,200 words: the note covers three chapters and three hand skills.

New facts and sources:
- Breaths with a pulse, 1 every 2 to 3 seconds; pauses under 10 seconds; change of compressor every 2 minutes; two-finger method dropped; a third of the chest depth: AHA paediatric basic life support 2025 (cpr.heart.org). IAP STG 2022 Ch-055 gives 15 to 20 rescue breaths a minute; the note follows AHA 2025.
- Mask size, C and E hold, 15 L/min, gentle squeeze: Queensland Children's Hospital bag valve mask sheet. Pad behind the shoulders, bone and not soft tissue, 1 second a breath, gastric tube, oral airway if no gag: MSD Manual. Infant neutral, child sniffing; parents present; senior decides when to stop: Royal Children's Hospital (RCH) Melbourne, resuscitation.
- Bone needle: 1 cm (young) or 2 cm (older) below the tuberosity, 18G, contraindications, "give", 20 or 50 mL syringe, 1% lidocaine: RCH intraosseous access. 15 mm drill needle for 3 to under 40 kg, 5 to 10 mL flush, one attempt a site, at most 24 hours: MSF cholera guideline, appendix 6.
- Weak solution, 6 mg in 1,000 mL, 1 mL/kg/hour = 0.1 microgram/kg/min, dextrose 5% suitable for both: Perth Children's Hospital adrenaline and noradrenaline monographs. Arithmetic: 0.05 microgram/kg/min at 16 kg = 8 mL/hour.
- 709 children, leak in 2.5%, mostly hand: Surviving Sepsis children 2026, recommendation 32.
- Ceftriaxone into the muscle: RCH sepsis guideline. 50 mg/kg every 12 hours: IAP STG 2022 meningitis, as already recorded; 16 kg = 800 mg.
- Urine below 1 mL/kg an hour as a warning: RCH sepsis guideline.
- Pulse sites (brachial, femoral): IAP STG 2022 Ch-055.

Numbers: none lost or changed. New ones are the worked child (16 kg, 78, 160 mL, 800 mg, 8 mL) and the facts above.

UNCHECKED (non-care): that most arrests in children are asystole or PEA; that SIRS was dropped because too many children with mild illness met it. UNCHECKED technique, standard teaching: pressing the breastbone for 5 seconds for refill, with over 2 seconds slow; pad positions (right collar bone, left armpit; Queensland Ambulance sheet confirms only "anterior-lateral").

Drawings wanted:
- After `b-sh-bvmsteps`: mask held on an infant's face with the C and E hold, towel under the shoulders. Labels: C, E, bone of the jaw, towel, chin cleft.
- After `b-sh-iosteps`: child's upper shin with kneecap, tibial tuberosity, growth plate and needle on the flat inner surface at a right angle, 1 to 2 cm below the tuberosity.
