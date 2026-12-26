# Media plan: Everyday behaviour: tantrums, breath-holding, pica, bedwetting and sleep

- `h-bhv-tod`: none. Tantrums and spells are compared in tables; a picture would show an identifiable child.
- `h-bhv-hab`: none. Habits, lead levels and behaviour by age are tables.
- `h-bhv-wet`: none. Causes, steps and doses are a list, an algorithm and tables.
- `h-bhv-slp`: none. Sleep hours and night events are tables.

## Coverage map

- Tantrums and breath-holding (chapter 43): `b-bhv-tan` to `b-bhv-iron`
- Positive parenting (20): `b-bhv-ridd`, `b-bhv-pos`
- Pica and rumination (36): `b-bhv-pica`, `b-bhv-lead`, `b-bhv-habit`
- Motor disorders and habits (37): `b-bhv-habit`
- Lying, stealing, truancy (44) and aggression (45): `b-bhv-act`
- Somatic symptoms (35): `b-bhv-body`
- Loss and bereavement (30): `b-bhv-loss`
- Enuresis and voiding dysfunction (580): `b-bhv-def` to `b-bhv-spray`
- Sleep medicine (31): `b-bhv-hours` to `b-bhv-osa`, `b-bhv-term`
- Left out: tic drug doses and chelation doses (specialist; lead poisoning belongs to the poisoning note); conduct disorder treatment (Adolescent mental health note); treatment of narcolepsy and restless legs (named in `b-bhv-day2`)

## Verify

Confirmed while building:
- IAP STG 2022 tantrums (ages, 1 to 3 minutes, over 5 a day or 15 minutes, RIDD), breath-holding (10 to 60 seconds, iron, ECG in pale type) and enuresis (types, desmopressin 0.2 to 0.4 mg 1 hour before sleep, oxybutynin 0.5 to 0.6 mg/kg/day, 3 to 4 months of laxative) read.
- ICCS 2020 paper read: tablets 0.2 to 0.4 mg, melt 120 to 240 micrograms, 200 mL in the last hour then none, 14 dry nights, imipramine third line.
- Nasal desmopressin for bedwetting withdrawn by the US regulator: PMC6233184.
- Behaviour therapy first for tics: PMC13848981, PMC13319921. Pica for a month or more: PMC8724691. Sleep hours at 3 to 17 years: PMC13875019. Breathing exercise for rumination: PMC11999049.
- Lead: WHO 2021 guideline read: act on the source from 5, iron and calcium if low, chelate from 45, close watch from 70 micrograms/dL.
- Tele-MANAS 14416: PMC12966818 (24 hours, more than 20 languages).

Reviewer (26 Dec 2026):
- Confirmed: oxybutynin at most 15 mg/day, short-acting tablets, over 5 years (US label: 5 mg three times a day). It does not apply to long-acting tablets.
- Confirmed: iron 3 mg/kg/day (PMC13175440). Spell trials used 4 mg/kg/day (PMC12557941) and 6 mg/kg/day (PMC10704295), now stated.
- Confirmed: snoring 3 nights a week (PMC13756147); about 15% become dry each year (PMC13384243); 1 event an hour on a sleep study (PMC13856579); 200 mL fluid rule (ICCS 2020).
- Corrected: "pica and pallor" were sent to the twice-weekly programme syrup, which only prevents iron lack. Now daily treatment iron. Deworming from 1 year.
- Corrected: lead 70 or more. WHO 2021 makes injected chelation a must for encephalopathy, and asks for close watch from 70; the row now says so.
- Added: `b-bhv-day2` (daytime sleepiness); a spell over 1 minute needs another cause sought (IAP).
- UNCHECKED: injecting at 70 or more in a well child (usual practice, WHO allows either route); sleep hours under 3 years (AASM 2016, recalled); waking a child before the usual hour of a terror; `b-bhv-day2` (standard teaching).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-pica-lead-knee | https://pmc-oa-opendata.s3.amazonaws.com/PMC13499693.1/cureus-0018-00000113253-i01.webp | Knee X-rays of a 2-year-old with pica and lead poisoning (Figure 1) | Radiograph: Cureus 2026;18(7):e113253, CC BY 4.0, via PMC | 1731814b02021ee657b997c04cf74ba5f3d25cbe69bbcac4be8546fdbbe467c7 | after `b-bhv-lead`: A near-normal film with a dangerous lead level |
| paed-trichobezoar | https://pmc-oa-opendata.s3.amazonaws.com/PMC12475583.1/gr4.jpg | Trichobezoar removed from the stomach of a 7-year-old girl (Figure 4) | Photo: Int J Surg Case Rep 2025;135:111940, CC BY 4.0, via PMC | f08e007932ab3e70e97c4b012e1ced4f1eff8e906afbc205d43c0b67abd93649 | after `b-bhv-pica`: What hair eating can end in |
| paed-adenoid-ratio | https://pmc-oa-opendata.s3.amazonaws.com/PMC11932914.1/fonc-15-1508525-g001.jpg | Lateral X-ray of the nasopharynx: how to measure the adenoid (Figure 1) | Radiograph: Front Oncol 2025;15:1508525, CC BY 4.0, via PMC | 2a76975e59c88385a0f02b608dec81e4f00b5a6f065281c2912fc4831541df94 | after `b-bhv-osa`: See the adenoid that causes the snoring |
