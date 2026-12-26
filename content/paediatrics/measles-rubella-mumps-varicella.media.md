# Media plan: Fever with a rash: measles, rubella, chickenpox, mumps and their look-alikes

- `h-mrv-look`: none in this set. Rash photographs on Indian skin, with no identifiable face, would help most here later.
- `h-mrv-mea`: none. Doses and contacts are tables. A Koplik spot picture could be added later.
- `h-mrv-vz`: none. Doses and contacts are tables.
- `h-mrv-mumps`: none. Skin viruses are a table; a molluscum picture could be added later.

## Coverage map

- Measles (chapter 293): `b-mrv-course` to `b-mrv-dx`, `b-mrv-case`
- Mumps (chapter 295): `b-mrv-mumpsw`, `b-mrv-mumpsc`
- Varicella-zoster (chapter 300): `b-mrv-vzcourse` to `b-mrv-vzpep`
- Roseola (chapter 303): `b-mrv-table`, `b-mrv-ros`
- Parvoviruses (chapter 298): `b-mrv-table`, `b-mrv-parvo`
- Mpox (chapter 767): `b-mrv-steps`, `b-mrv-mpox`
- Cutaneous viral infections (chapter 708): `b-mrv-skin`, `b-mrv-genital`
- Rubella (chapter 294) belongs to torch-congenital-infections; here only the rash and the reason for the vaccine: `b-mrv-table`, `b-mrv-contra`
- Vaccines: `b-mrv-vax`, `b-mrv-contra`, in step with imm-schedule-catchup-aefi
- Left out: shingles in detail and bocavirus (rare in children), Kawasaki disease (kawasaki-vasculitis)

## Verify

Confirmed while building:
- Measles course, vitamin A by age on 2 days: IAP STG 2022 measles; PMC12271920; WHO 2013 in PMC11168367.
- Measles immunoglobulin 0.5 mL/kg IM at most 15 mL, IVIG 400 mg/kg, within 6 days; vaccine within 72 hours: CDC sheet and Iowa HHS sheet read.
- Oral aciclovir 20 mg/kg 4 times a day for 5 days and who gets it; IV if immunity is weak, 7 to 10 days; vaccine within 3 to 5 days; newborn window; oral prevention 10 mg/kg: IAP STG 2022 varicella, text and flowchart read.
- At most 800 mg a dose, IV 10 mg/kg 8-hourly until 48 hours with no new spots, oral prevention 20 mg/kg from day 7, IVIG 400 mg/kg: US paediatric opportunistic infection guidelines (clinicalinfo.hiv.gov) read.
- VZIG 125 units for 10 kg, at most 625, 62.5 at 2 kg or less, up to 10 days: PMC9762609, PMC8136631, PMC4928530. The IAP flowchart prints 1.25 units for 10 kg, a misprint.
- Roseola timing: PMC10874238. Parvovirus: PMC12854570, PMC13371267. Molluscum 6 to 12 months: PMC13247658. Tecovirimat trials: PMC13715304.
- Vaccine ages: IAP-ACVIP 2025 table and NIS on disk. Extra MR dose from 6 months around a case: Delhi Directorate of Family Welfare minutes, 16 March 2026.
- The 2026 elimination goal is not expected to be met: press summary of WHO comments, November 2026 (the note says only that cases continue).

Reviewer (26 Dec 2026):
- Corrected: newborn chickenpox IV aciclovir 10 to 15 mg/kg, now 20 mg/kg every 8 hours (Australasian guideline in the ANMF aciclovir sheet 2025; same as torch-congenital-infections). 10 to 15 mg/kg is kept as the other practice (PMC13515154).
- Corrected: measles immunoglobulin row now includes 6 to 11 months seen after 72 hours; newborn VZIG now gives 62.5 units at 2 kg or less.
- Confirmed: 28 days of watching after VZIG, and no ibuprofen because of invasive strep (RCH Melbourne chickenpox page). Third vitamin A dose at 4 to 6 weeks (PMC12271920, PMC5815733); the note's 2 to 6 weeks includes it.
- Isolation: day 4 of rash (CDC), with the IAP day 5 now named. MMR and chickenpox vaccines, ages and HIV limit agree with imm-schedule-catchup-aefi.
- Added: waiting times after immunoglobulin of 6, 5 and 8 months (CDC best practice table 3-6); ward isolation days 8 to 21 or 28; rubella, home for 7 days.
- UNCHECKED: start of the third vitamin A dose at 2 weeks; rubella 7 days, ward isolation from day 8, mumps timing, salicylic acid for 12 weeks, SSPE 7 to 10 years (standard teaching); mpox 3 to 21 days (the IAP text says 10 to 14).
