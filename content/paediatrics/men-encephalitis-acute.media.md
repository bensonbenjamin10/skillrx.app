# Media plan: Meningitis, encephalitis and brain abscess in children: the first hour and after

- `h-men-see`: none. No pictures in this set; the teaching is in tables and an algorithm.
- `h-men-hour`: none. No pictures in this set; the teaching is in tables and an algorithm.
- `h-men-brain`: none. No pictures in this set; the teaching is in tables and an algorithm.
- `h-men-later`: none. No pictures in this set; the teaching is in tables and an algorithm.

## Coverage map

- Central nervous system infections (chapter 643): `b-men-what` to `b-men-icp`, `b-men-enc`, `b-men-watch`, `b-men-ear`
- Neisseria meningitidis (237): `b-men-three`, `b-men-rash`, `b-men-long`, `b-men-vacc`, `b-men-case`
- Haemophilus influenzae (240): `b-men-bugs`, `b-men-three`, `b-men-long`, `b-men-vacc`
- Streptococcus pneumoniae (228): `b-men-three`, `b-men-long`, `b-men-ear`, `b-men-vacc` (pneumonia itself: the pneumonia note)
- Brain abscess (644): `b-men-abs`, `b-men-tof`
- Primary amebic meningoencephalitis (326): `b-men-pam`, `b-men-pamrx`, `b-q-men-amoeba`
- Left out: newborn meningitis, TB meningitis, JE and rabies in detail (their own notes in PLAN.md)

## Verify

Confirmed while building:
- Organisms by age, scan before lumbar puncture (GCS under 12, focal sign, status), platelets under 50,000, vancomycin 10 to 15 mg/kg 6-hourly, ceftriaxone 50 mg/kg 12-hourly, treatment lengths, steroid within 4 hours: IAP STG 2022 Ch 56 read. CSF table: IAP Ch 56 and Ch 132.
- Encephalitis definition, aciclovir 20 mg/kg 8-hourly for 14 to 21 days: IAP STG Ch 115 and 132; same wording as DOSES.md and `seiz-febrile-status-epilepticus`.
- Dexamethasone from 3 months, up to 12 hours late, stop unless pneumococcus or Hib; hearing test within 4 weeks: NICE NG240 text read. Dose 0.15 mg/kg 6-hourly, at most 10 mg, 4 days: PMC13708625.
- Ciprofloxacin contact doses by age: UKHSA meningococcal guideline, November 2026, read. Hib rifampicin 20 mg/kg for 4 days, at most 600 mg: RCH Melbourne table read.
- Brain abscess: third-generation cephalosporin with metronidazole in children and adults, 6 to 8 weeks, 4 after excision: ESCMID text in PMC10972965; 2.5 cm: PMC13428759.
- Naegleria regimen: CDC clinical care page (names posaconazole; fluconazole is the older choice). Kerala 2025: PMC13555710, PMC12826385. These two and PMC13186982 disagree on which amoeba led the outbreak, so the note gives no species count.
- Azithromycin 10 mg/kg in AES: PMC12324931. Scrub typhus 45 to 60% of AES in Uttar Pradesh studies: PMC8863615.
- 3% saline 3 mL/kg, mannitol 0.25 g/kg: NHS Tayside paediatric page. Penicillin V 125 and 250 mg twice a day: PMC12188923. Newborn CSF 95th centile 12 to 14 cells: PMC13722749.

Reviewer (26 Dec 2026):
- Confirmed: aciclovir alternatives for children (UCSF 15 mg/kg from 3 months to under 12 years, 10 mg/kg from 12; Perth Children's Hospital 20 mg/kg to 12 years, at most 750 mg a dose). IAP 20 mg/kg stays first, as in DOSES.md. IAP Ch 56 organisms, CSF table, lengths, vancomycin, platelets and scan rule re-read. CDC Naegleria page re-read. Doxycycline 2.2 mg/kg twice a day, 100 mg, and azithromycin 10 mg/kg, 500 mg (IAP STG Ch 39). Metronidazole 30 mg/kg/day in brain infection (PMC13561185, which also uses 7.5 mg/kg, at most 500 mg). Fever in 49% of brain infections, adults (PMC11572408). Ciprofloxacin contact doses (RCH Melbourne). Newborn CSF protein mean 90, SD 30 mg/dL (IAP Ch 56).
- Corrected: aciclovir lower dose "3 months to 12 years" to "3 months to 11 years, 10 mg/kg from 12 years", with a 750 mg cap that some units use. Naegleria azole "posaconazole, or fluconazole; by protocol" to CDC posaconazole 6 to 10 mg/kg, at most 300 mg, twice on day 1 then daily. Amphotericin into the CSF added (CDC). Hib rifampicin under 1 month 10 mg/kg added (RCH).
- Added: `b-men-alt` (rifampicin and ceftriaxone for contacts, RCH), `b-men-comp` (complications, adrenal bleed).
- UNCHECKED: mannitol 0.5 g/kg upper figure and running time (one paediatric series used 0.5 to 1 g/kg, PMC8888221). HSV PCR negative in the first 3 days (standard teaching, same as the medicine note).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-meningococcal-purpura-brown-skin | https://pmc-oa-opendata.s3.amazonaws.com/PMC13356594.1/cureus-0018-00000110715-i03.jpg | Purpura on the legs of a toddler with meningococcal sepsis (Figure 3) | Photo: Cureus 2026;18(6):e110715, CC BY 4.0, via PMC | c6f79558f88577c00ae02fb24c7b81845fe060a4deddabc20fdb1578159f6fc2 | after `b-men-rash`: How purpura looks on brown skin |
| paed-brain-abscess-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC11994831.1/cureus-0017-00000080591-i01.jpg | MRI: ring-enhancing left temporal brain abscess in a child (Figure 1) | MRI: Cureus 2025;17(3):e80591, CC BY 4.0, via PMC | 61f8916eacdc724bd9799e3cc6c26270d7e16aabe8880a4a0ccaf3189de88dbd | after `b-men-abs`: Recognise the ring, even without fever |
| paed-subdural-empyema-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC12452293.1/pediatrrep-17-00094-g004.jpg | MRI: subdural empyema after Salmonella meningitis in an infant (Figure 4) | MRI: Pediatr Rep 2025;17(5):94, CC BY 4.0, via PMC | 7efdc9c4fb493d9efab70d1538a31f21a9a840a16f2424853454d636a0bbb907 | after `b-men-comp`: A complication to look for when a baby does not improve |
| paed-hsv-encephalitis-mri | in library | FLAIR MRI in HSV encephalitis, right mesial temporal and insular high signal (Figure 1) | MRI: Radiol Case Rep 2026;21(12):6422-7, CC BY 4.0, via PMC | b6a6def580ae4eb268226249fe5df3fc2d262d7cc367221c8d9cfbb451b121cd | after `b-men-enc`: Recognise the temporal lobe pattern of HSV |
