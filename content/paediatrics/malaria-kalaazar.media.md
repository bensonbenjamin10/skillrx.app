# Media plan: Malaria and kala-azar in children: test, dose by weight, and catch the severe child

- `h-mal-test`: none. Tests, species and severity are tables; no pictures in this set.
- `h-mal-oral`: none. Doses are tables; no pictures in this set.
- `h-mal-sev`: none. The algorithm and tables carry it; no pictures in this set.
- `h-mal-kala`: none. Tables; no pictures in this set.

## Coverage map

- Malaria (334): tests `b-mal-tests`, species `b-mal-species`, severity `b-mal-severe`, oral treatment `b-mal-cq` to `b-mal-again`, severe `b-mal-steps` to `b-mal-late`, congenital `b-mal-cong`, prevention `b-mal-prevent`
- Leishmaniasis (331): `b-mal-kalathink`, `b-mal-kaladx`, `b-mal-pkdl`
- Babesiosis (335), African (332) and American (333) trypanosomiasis: one row each in `b-mal-rare`
- Left out: life cycle in detail, cutaneous and mucosal leishmaniasis, tafenoquine (not in the India policy), arteether (adults only)

## Verify

Confirmed while building:
- National Drug Policy 2013 (ncvbdc.mohfw.gov.in, read through a web fetch): chloroquine 10/10/5, primaquine 0.25 mg/kg for 14 days and 0.75 mg/kg once, not under 1 year, AS+SP 4 + 25/1.25 mg/kg, AL bands, SP not under 5 months, AL not under 5 kg, artemether, quinine 20 then 10 mg/kg. IAP malaria STG read whole (AL bands, glucose 4-hourly, transfusion thresholds, prophylaxis doses). 2025 health worker module agrees.
- Artesunate 3 mg/kg under 20 kg: WHO as quoted in PMC13195890, PMC7132403 and the CDC tables (June 2026). India policy and IAP print 2.4 mg/kg at all weights; the note says so.
- PKDL miltefosine by age and weight, not under 2 years: NVBDCP PKDL guideline and PMC8061474. Single-dose liposomal amphotericin first: NVBDCP 2015 operational guideline.
- Benznidazole 5 to 8 mg/kg for 60 days at 2 to 12 years: CDC page. T. evansi in Maharashtra: PMC10819111.
- Weekly primaquine 0.75 mg/kg for 8 weeks: PMC5908060. IAP prints 6 weeks.

Not followed in the IAP malaria STG, on purpose: "10 mg/kg of primaquine" weekly suppression (a misprint, chloroquine is meant), packed cells 5 mL/kg, "raised ICP is not a feature of cerebral malaria", 45-minute vomiting rule (30 minutes used, as in the health worker module).

Reviewer (26 Dec 2026):
- Confirmed: quinine 20 mg/kg (max 1.4 g), then 10 mg/kg (max 700 mg) 8-hourly (CATS London malaria guideline 2026); no loading dose after recent quinine (MSF). Single primaquine max 45 mg in India (PMC13321409); daily max 15 mg is the adult tablet dose (PMC9332623).
- Confirmed: packed cells 10 mL/kg (or whole blood 20 mL/kg) over 4 h (WHO severe malaria handbook 2012); rectal artesunate 10 mg/kg once under 6 years (MSF). IAP bands, thresholds and prophylaxis reopened: agree.
- Added: `b-mal-slpq`, the haemolysis risk of the single dose and WHO's 0.25 mg/kg (PMC10114449, PMC9479278); `b-mal-again`, malaria that returns before or after 28 days (IAP STG).
- UNCHECKED: artesunate mixing volumes (standard label, sums correct); rectal artesunate supply in India; WHO advice under 5 kg; amphotericin 10 mg/kg "at any age"; babesiosis 7 to 10 days and fexinidazole limits (agree with the medicine notes); clindamycin or a different ACT after failure uses WHO teaching beside IAP; an ACT for vivax that fails.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Artesunate mixing (1 mL bicarbonate, then 5 mL saline IV or 2 mL IM): Perth Children's Hospital monograph.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-malaria-thick-thin-film | in library | Thin and thick blood films of Plasmodium falciparum (Figure 1) | Films: Cureus 2024;16(11):e74279, CC BY 4.0, via PMC | 48ddc9f33d021ed7342d4f212183078dd04d942b9f9336fc97c003250e3ddb41 | after `b-mal-tests`: What each film is for |
| paed-vivax-schizont-film | https://pmc-oa-opendata.s3.amazonaws.com/PMC13392909.1/cureus-0018-00000111347-i02.jpg | Blood film: Plasmodium vivax schizonts (Figure 2) | Film: Cureus 2026;18(6):e111347, CC BY 4.0, via PMC | de8a785a9613f110871affe339c00b2934699eb78b135fd592cae716133e2794 | after `b-mal-species`: Tell vivax from falciparum on the film |
| paed-ld-bodies-marrow | in library | Leishman-Donovan bodies within macrophages on a bone marrow smear, Giemsa (Figure 1) | Smear: Front Med (Lausanne) 2025;12:1693178, CC BY 4.0, via PMC | 4e883c88be80af23eefdac5ec7c9378173b1b12eef6d38785509030a66b22d6c | after `b-mal-kaladx`: Recognise LD bodies in marrow |
