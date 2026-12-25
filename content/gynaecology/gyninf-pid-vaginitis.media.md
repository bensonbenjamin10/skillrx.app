# Media plan: vaginal discharge, PID and genital tuberculosis (Williams Gynecology, chapter 3)

- `h-gyninf-discharge`: `b-gyninf-clue`, clue cell on a stained smear. The algorithm `b-gyninf-algo` carries the decision.
- `h-gyninf-treat`: none. Regimen tables; photographs of genital ulcers are not needed to teach the brief table.
- `h-gyninf-pid`: none. An MRI of a tubo-ovarian abscess was found (PMC12385091, Figure 4) but left out: four sequences, too specialised, and two pictures are enough.
- `h-gyninf-tb`: `b-gyninf-hsg`, hysterosalpingogram with pipe-stem and beaded tubes.

## Coverage map

Written from knowledge of the subject, not from the book's text.

| Teaching point | Where |
| --- | --- |
| Normal discharge, work-up, wet mount, pH | `h-gyninf-discharge` |
| BV, candida, trichomonas: regimens, recurrence, partners, pregnancy | `b-gyninf-regimens` to `b-gyninf-preg` |
| Cervicitis, M. genitalium | `b-gyninf-cerv` |
| Genital ulcers | `b-gyninf-ulcers`, `b-gyninf-ulcer2` |
| PID criteria, regimens, admission, sequelae | `h-gyninf-pid` |
| Tubo-ovarian abscess, rupture | `b-gyninf-toa`, `b-gyninf-rupture` |
| NACO kits | `b-gyninf-naco` |
| Genital tuberculosis | `h-gyninf-tb` |
| Genital warts, molluscum, scabies, urinary infection, toxic shock | left out: outside this note's focus; a later chapter 3 note can take them |
| Syphilis stages and serology | left out: only the ulcer is taught here |

## Verify

Reviewed 25 Dec 2026 by a second agent (claude-opus-5-6). "Primary" means the guideline's own text was read.

1. Confirmed: every PID regimen, inpatient and outpatient, including inpatient ceftriaxone 1 g IV every 24 hours, clindamycin with gentamicin, ampicillin-sulbactam 3 g every 6 hours (PMC12399346 and the North Dakota health department table of CDC 2021). The CDC site itself refused the request.
2. Confirmed: BV, trichomoniasis and M. genitalium regimens of CDC 2021 (same table; PMC12195419).
3. Confirmed, primary: NACO 2024, Table 3.9, contents of kits 1 to 8 (naco.mohfw.gov.in PDF). Kit 8 is cefixime 800 mg once and doxycycline for 7 days; the 14 days in PMC12716636 is wrong. Kit 4 is also for when benzathine penicillin is not available. PID, IUCD (3 weeks; 48 to 72 hours) and 60-day partner advice also match.
4. Corrected: the trichomoniasis question cited NACO for the 7-day course, but NACO also accepts single 2 g doses. The stem now asks for CDC 2021, and the India block states the difference.
5. Corrected: ACOG 2025 advises "considering" partner treatment in recurrent symptomatic BV, and shared decisions for a first episode (Medical Dialogues and Bedsider summaries; ACOG text not opened). NACO does not treat BV partners routinely (primary).
6. Confirmed: boric acid 600 mg for 3 weeks (CDC, PMC13599729), 14 days (NACO, primary); fluconazole weekly for 6 months and metronidazole gel twice weekly for over 3 months (NACO, primary).
7. Confirmed: abscess size, 7.4 cm or more predicts failure of antibiotics (PMC12511768); median 7.0 cm in failures (PMC13877399).
8. Confirmed: Westrom 8, 20 and 40% (PMC13897394, citing the 1992 cohort).
9. Corrected: genital tuberculosis, endometrium 50 to 80% (PMC12463376, PMC13049757).
10. Confirmed: wet mount sensitivity 35 to 70% (PMC13298567). Removed: "about half of guesses are wrong", now "often wrong".
11. Added: M. genitalium in PID (NACO, primary), late syphilis dose, genital warts with pregnancy choices (PMC9825897).
12. Confirmed by the builder and not reopened: StepUp 35% against 63% (PMC13131920, PMC13484885).
13. Pictures: both files downloaded, sha256 and size match, CC BY 4.0, captions agree with the source legends, no names or numbers in the margins.
14. UNCHECKED: chlamydia test of cure at about 4 weeks in pregnancy, retest at 3 months, and clindamycin 2% cream weakening condoms (CDC pages refused; the table confirms the condom warning for ovules only). INDEX-TB text was not opened.
15. Confirmed: genital tuberculosis regimen, 2 months HRZE then 4 months HRE, daily by weight band (PMC8402974).

Fact check 25 Dec 2026: confirmed test of cure 4 weeks after treatment in pregnancy, retest at 3 months, and clindamycin cream weakening latex for 5 days (CDC 2021, PMC8344968). This closes item 14 except INDEX-TB.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| gyninf-clue-cell-gram | https://pmc-oa-opendata.s3.amazonaws.com/PMC13228082.1/spectrum.03668-25.f003.jpg | Clue cells on a vaginal smear (Figure 3) | Micrograph: Microbiol Spectr 2026;14(6):e03668-25, CC BY 4.0, via PMC | 801199b4d424c6cdba2451fa010ccf0f3d8b0552ab7c23b8db0775f7da41b896 |
| gyninf-tb-hsg-beaded | https://pmc-oa-opendata.s3.amazonaws.com/PMC9697622.1/ofac543f1.jpg | Hysterosalpingogram in female genital tuberculosis (Figure 1) | X-ray: Open Forum Infect Dis 2022;9(11):ofac543, CC BY 4.0, via PMC | 158e24c8870f7ea3beffc4b917c35f8b4dc9d4ba855f479880273f093b2c5d31 |
