# Media plan: ihd-ccs-treatment (topic 2 of 2: chronic coronary syndromes, drugs, revascularisation and INOCA)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture placed
(open licence, CC BY), no video, no active lesson (the chapter's lesson is in `ihd-ccs-diagnosis`).

- `h-ihdt-prevent`: none. Antiplatelet durations and LDL goals are numbers in text and tables; a picture would repeat
  them.
- `h-ihdt-angina`: none. The anti-anginal table carries mechanism and cautions; a drug-site diagram would be a
  candidate own schematic (content head), not a found picture.
- `h-ihdt-revasc`: none. A CABG or stent picture would be decorative; the decisions are in the table.
- `h-ihdt-inoca`: one picture. `b-ihdt-spasm-image`, after `b-ihdt-vsa`: three angiogram frames of the LAD at
  baseline, in diffuse spasm after intracoronary acetylcholine, and open again after nitroglycerin. Why: it shows
  what "angina with open arteries" means and what the provocation test proves, which prose cannot.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| ihd-ach-lad-vasospasm | https://pmc-oa-opendata.s3.amazonaws.com/PMC13662397.1/ytag691f2.webp | Acetylcholine provocation: diffuse LAD vasospasm relieved by nitroglycerin (Figure 2) | Angiogram: Eur Heart J Case Rep 2026;10(10):ytag691, CC BY 4.0, via PMC | 3cdb7b3f76ea29514db99ba57505969f38a9c6a11244408d7c7608218cad6dc5 |

Licence checked on the PMC open-data JSON: `license_code` "CC BY". Size 1600 x 667. No names, faces or brand names
visible (an implanted device shows at the edge, unlabelled). Not used by any other note (sha256 grep, 15 Dec 2026).

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 273, Ischemic Heart Disease; `source.pages` 2030 to 2045 (whole chapter). Own words;
  guidelines ESC 2024 CCS, 2023 AHA/ACC chronic coronary disease, 2019 ESC/EAS dyslipidaemia, Lipid Association of
  India consensus statements.
- Scope: event prevention (lifestyle, antithrombotics, lipids, other drugs), anti-anginals, revascularisation and the
  trials behind it, INOCA/ANOCA and vasospasm. Secondary prevention after STEMI is left to
  `stemi-complications-secondary`; DAPT after ACS to the NSTE-ACS and STEMI notes; AF with PCI to
  `af-stroke-prevention`.
- Tuning: 4 sections, 37 blocks, 10 questions (2, 3, 3, 2), 17 cards (5, 5, 3, 4), 1 picture. Warm-up:
  `q-ihdt-ischemia`, `q-ihdt-vsa-bb`.

## Verify

1. ESC 2024: clopidogrel as a long-term alternative to aspirin after PCI (class and wording); DAPT 6 months after
   elective PCI, 1 to 3 months if high bleeding risk (ESC 2024 and ACC/AHA 2023).
2. Ticagrelor 60 mg twice daily long term after MI (PEGASUS) and rivaroxaban 2.5 mg twice daily (COMPASS) as the
   ESC 2024 options for high ischaemic risk.
3. ACC/AHA 2023 non-statin threshold: LDL 70 mg/dL or more in very-high-risk patients (class 2a); whether it also
   names 55 mg/dL.
4. LAI goals: below 50 mg/dL for established CAD; 30 mg/dL or less for the highest-risk ("extreme risk category B")
   group; non-HDL goal = LDL goal plus 30. Check the 2020 update wording and which groups qualify.
5. Colchicine 0.5 mg: ESC 2024 class IIa, ACC/AHA 2023 class 2b.
6. ESC 2024 annual influenza vaccination (class I) and BP target below 130/80 if tolerated.
7. ISCHEMIA numbers (5,179 randomised, median 3.2 years) and exclusions; REVIVED-BCIS2 and STICH outcomes.
8. Ivabradine contraindications as written (verapamil, diltiazem, strong CYP3A4 inhibitors).
9. Coronary flow reserve cut-off "below 2.0 to 2.5" and IMR 25 or more; ESC 2024 class for invasive coronary
   function testing in ANOCA/INOCA.
10. NPPA stent price cap date (February 2017) and PM-JAY coverage of PTCA and CABG, stated generally.
11. Glyceryl trinitrate dosing (0.3 to 0.5 mg tablet, 0.4 mg spray) and the "three doses or 15 minutes" rule.

### Reviewer (15 Dec 2026, separate agent)

- Item 1: ESC 2024 DAPT 1 to 6 months by bleeding risk (6 low, 1 to 3 months high, class I A); clopidogrel 75 mg a
  safe alternative to aspirin after MI or PCI (class I A). Fixed: AF after elective PCI is OAC plus clopidogrel up to
  6 months (12 if high ischaemic risk), aspirin stopped within about a week, then OAC alone; the note said 12 months
  (that is the ACS rule, as in `nste-acs` and `stemi-complications-secondary`). Sources: ESC Essential Messages 2024
  CCS; Selvarajah et al. review of ESC 2024.
- Item 2: ticagrelor 60 mg (PEGASUS) and rivaroxaban 2.5 mg bid plus aspirin (class IIa) confirmed.
- Item 3: ACC/AHA 2023 threshold 70 mg/dL kept; 55 mg/dL is the 2022 ACC ECDP and the ACC/AHA 2025 ACS figure, as the
  STEMI note says.
- Item 4: LAI 2023 Consensus Statement IV: LDL below 50 mg/dL very high risk, 30 mg/dL or less extreme risk (Global
  Heart 2024 review of South Asian guidelines). Wording changed to "extreme-risk group". Group membership left general.
- Item 5 confirmed (ESC 2024 IIa; ACC/AHA 2023 2b, Clin Cardiol 2024 review).
- Item 7 confirmed (ISCHEMIA 5,179, median 3.2 years; REVIVED-BCIS2 2022; STICHES 10-year). ORBITA-2 (NEJM 2023)
  added: PCI relieved angina better than placebo in patients off anti-anginals.
- Item 9: ESC 2024 recommends invasive coronary functional testing for persistent ANOCA/INOCA (Essential Messages).
- Item 11: nitrate advice changed to the ACC/AHA instruction (call for help if not better 5 minutes after the first
  dose; repeat every 5 minutes up to three).
- Items 6, 8, 10 left as written (standard; NPPA cap 13 Feb 2017).

### Consistency edit (15 Dec 2026, chapter 116 reviewer)

- Item 3 superseded: the March 2026 ACC/AHA dyslipidaemia guideline (as reviewed in `lipid-treatment`) sets LDL below
  70 mg/dL for clinical ASCVD and below 55 mg/dL in very high risk. Changed `b-ihdt-lipid` text and the ACC/AHA row of
  `b-ihdt-lipid-goals` to say so; guideline added to `source.guidelines`. No card or question quoted the old 70 figure.
