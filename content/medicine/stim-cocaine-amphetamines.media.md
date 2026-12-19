# Media plan: cocaine, amphetamines, MDMA and hallucinogens (topic 1 of 1, Harrison's 21e ch. 457)

One line per level-1 section: the media it carries, or none and why. 1 picture, no video, no active lesson
(the chest pain sequence is carried by an algorithm block; the chapter's lesson budget is left unused).

- `h-stim-pharm`: none. Mechanisms and drug comparison are tables; photographs of drugs or paraphernalia would be
  decorative and could show brand-like markings.
- `h-stim-heart`: picture `b-stim-qrs-ecg` after `b-stim-qrs-pearl` (picture pass 18 Dec): two 12-lead ECGs from one
  patient after cocaine ingestion, wide QRS with RBBB shape and Brugada-like ST elevation, then narrow QRS in sinus
  rhythm (PMC4008519 Fig 1, 600 x 743, no face). Licence: the article states CC BY 3.0, so the block uses licence
  agreement, LEGAL-PENDING. The ECG footer carries the recorder model number in tiny print, no logo.
- `h-stim-amph`: none. Agitation, hyperthermia and hyponatraemia are managed by decisions, carried by the table.
- `h-stim-halluc`: none. A cystoscopy picture of ketamine cystitis would be marginal for this audience.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| cocaine-wide-qrs-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC4008519.1/CRIM.CARDIOLOGY2013-704859.001.jpg | ECG after cocaine ingestion: wide QRS with Brugada-like pattern, then normal sinus rhythm (Figure 1) | ECG: Case Rep Cardiol 2013;2013:704859, CC BY 3.0, via PMC (licence agreement, LEGAL-PENDING) | ad80534751203489b92bc8341f60e37ea0a114b62813e8ce9a71f797c5684734 |

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 457, pages 3573 to 3578 (whole chapter range). Original writing; guidelines named only.
- Chapter split (6 pages, so 1 topic): `stim-cocaine-amphetamines`.
- Tuning: 4 sections, 32 blocks, 8 questions (1, 3, 2, 2), 18 cards (4, 5, 5, 4), 0 pictures, no lesson.
  Warm-up: `q-stim-toxidrome`, `q-stim-chest`.
- Cross-references: toxidromes and sodium bicarbonate dosing match `tox-approach`; stimulant hyperthermia cooling
  matches `heat-stroke-heat-illness`; opioid and alcohol disorders are in `oud-opioid-use-disorder` and
  `aud-alcohol-use-disorder` (named in prose as "the opioid and alcohol notes").
- Datura is in the hallucinogen table as the anticholinergic mimic Indian doctors meet; it is not a true hallucinogen.

## Verify

1. 2014 AHA/ACC NSTE-ACS guideline: beta-blockers not to be given in ACS with signs of acute cocaine intoxication
   (Class III); reasonable without signs of intoxication.
2. AHA 2008 scientific statement on cocaine-associated chest pain: benzodiazepines, aspirin, nitrates, then
   calcium channel blockers or phentolamine; PCI preferred for STEMI.
3. Observation of 9 to 12 hours for cocaine chest pain (AHA 2008).
4. Peak MI risk in the first hour after cocaine use (Mittleman 1999).
5. Sodium bicarbonate 1 to 2 mEq/kg for cocaine wide-QRS; lidocaine second-line.
6. Duration of effect figures for cocaine, crack, methamphetamine and MDMA.
7. MDMA hyponatraemia: 3% saline 100 mL bolus repeated up to twice (European hyponatraemia guideline 2014 uses
   150 mL of 3% over 20 minutes; US expert panel 100 mL). The note follows the 100 mL form; reviewer to pick one.
8. Hunter criteria wording (clonus, hyperreflexia, worse in the legs).
9. Magnitude of Substance Use in India 2019: relative prevalence of cocaine and ATS versus alcohol, cannabis,
   opioids; the note states no numbers.
10. Methamphetamine seizures in Manipur and Mizoram, as reported by the NCB; MDMA and ketamine reports.
11. NDPS Act section 64A immunity for volunteering for treatment (small quantity).
12. Nasha Mukt Bharat Abhiyaan launch year 2020; Tele-MANAS 14416 launched 2022.
13. Ketamine's status: controlled in India (scheduled under NDPS rules); not stated in detail in the note.

## Review (reviewer agent, 17 Dec 2026)

Confirmed: 1 (2014 AHA/ACC NSTE-ACS, Class III against beta-blockers with signs of acute cocaine intoxication); 2 and 3
(McCord, AHA 2008: benzodiazepines, aspirin, nitrates, CCB or phentolamine; PCI for STEMI; 9 to 12 h observation);
4 (Mittleman 1999, first-hour peak); 5 (bicarbonate 1 to 2 mEq/kg, matches `tox-approach`); 6; 8 (Dunkley QJM 2003);
11 (NDPS s.64A); 12 (Nasha Mukt Bharat 15 Aug 2020; Tele-MANAS Oct 2022).
Fixed: 7, the hyponatraemia row now names both forms (US 100 mL, repeated up to twice; European 150 mL over 20 min).
Uncertain, left out of the note: a cocaine-specific beta-blocker recommendation in ESC 2023 ACS or the 2025 ACC/AHA ACS
guideline could not be confirmed from the text (a 2026 review in Medicina attributes the position only to AHA/ACC 2014);
the note keeps the 2014 attribution. Items 9, 10 and 13 are stated without numbers and were left as written.
No pictures to check.
