# Media plan: infections acquired in health care facilities (topic 1 of 1, Harrison's 21e ch. 142)

One line per level-1 section: the media it carries, or none and why. 1 picture placed (picture pass, 18 Dec 2026, reused), no video, one active lesson
(the only one in the chapter).

- `h-hai-basics`: none. The five moments are a list; a hand-hygiene poster would be decorative and is often
  branded.
- `h-hai-devices`: none as a picture. The active lesson `b-hai-lesson` walks a new ICU fever: paired cultures,
  sorting true sources from bacteriuria and a CoNS contaminant, line removal for S. aureus, then the S. aureus
  bacteraemia sequence.
- `h-hai-pneumonia`: none. Regimens are a table; a VAP chest film is non-specific and teaches nothing a learner must
  recognise.
- `h-hai-ssi-cdi`: `b-hai-cdi-image`, after `b-hai-cdi`: four colonoscopy views of yellow-white C. difficile
  pseudomembranes. Reused picture (same file as `cdi-difficile-colitis`; title and credit copied exactly), CC BY 4.0,
  750 x 748. Picture pass 18 Dec 2026.
- `h-hai-mdr`: none. Enzymes and drugs are a table; the fever algorithm is a block.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| cdi-pseudomembranes-colonoscopy | https://pmc-oa-opendata.s3.amazonaws.com/PMC9968510.1/cureus-0015-00000034285-i03.jpg | Colonoscopy: pseudomembranes in C. difficile colitis (Figure 3) | Endoscopy: Cureus 2023;15(1):e34285, CC BY 4.0, via PMC | 55cbf45be7ef74fb30b9c4d95d266e7427991dbebff626822da4d24819f73bad |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 142, pages 1128 to 1135 (whole chapter). Original writing; guidelines by name only.
- Tuning: 5 sections, 45 blocks, 8 questions (1, 2, 2, 2, 1), 24 cards (5, 5, 5, 5, 4), no picture, 1 active lesson.
- Cross-references: community-acquired pneumonia (`b-hai-hap-def`). Occupational exposure and staff vaccination
  (in the chapter) are left out to keep one topic within budget.

## Verify

1. Surveillance onset "day 3 of admission" (CDC NHSN) and HAP/VAP "48 hours" (IDSA/ATS 2016).
2. ICMR-AIIMS HAI surveillance network: start year 2017, partners (AIIMS New Delhi, US CDC), and the Mathur et al.
   Lancet Glob Health 2022 citation and its findings (gram-negative predominance, high carbapenem resistance).
3. IDSA/ATS 2016 MRSA thresholds (10 to 20%), double gram-negative criteria and 10% unit threshold; ERS 2017 25%
   threshold and 7 to 8 days.
4. SHEA 2022 compendium: chlorhexidine oral care no longer recommended; toothbrushing recommended; subglottic
   drainage beyond 48 to 72 hours.
5. CLABSI: differential time to positivity 2 hours; S. aureus 14 days from first negative culture; Candida
   14 days, echinocandin, eye examination; IDSA 2009 line guideline as source.
6. CAUTI: replace catheter in place over 2 weeks before sampling; ASB exceptions (pregnancy, urological procedures).
7. SSI: WHO 2018 against post-operative prophylaxis; 60/120-minute window; cefazolin redose every 4 hours.
8. IDSA/SHEA 2021 CDI table (fidaxomicin doses, extended-pulsed, rifaximin chaser, fulminant regimen); severity
   markers. Bezlotoxumab left out (withdrawn from the market in 2025): confirm.
9. India CDI block: Vaishnavi C, Indian J Med Res 2010;131:487-99 citation; fidaxomicin availability in India.
10. ICMR AMRSN carbapenem resistance figures (worded qualitatively: "most Acinetobacter, a large share of
    Klebsiella"); NDM and OXA-181/OXA-232 as main enzymes; Walsh et al. Lancet Infect Dis 2011.
11. IDSA 2024 AMR guidance: ceftazidime-avibactam plus aztreonam or cefiderocol for MBL; sulbactam-durlobactam for
    CRAB; KPC uncommon in India.
12. Policy dates: NAP-AMR 2017; Red Line campaign; KARSAP; colistin ban for food-producing animals July 2019; ICMR
    AMSP guideline 2018; Kayakalp 2015; NCDC IPC guidelines 2020.

### Review (reviewer agent, 15 Dec 2026)

- 1, 3: confirmed. NHSN HAI date of event on or after day 3; IDSA/ATS 2016 48 h, VAP MDR risks (IV antibiotics 90 days, septic shock, ARDS, 5+ days, acute RRT), MRSA 10 to 20% or unknown, gram-negative 10%; ERS/ESICM 2017 >25% and 7 to 8 days.
- 2: FIXED. Mathur P et al. Lancet Glob Health 2022;10(9):e1317-25 confirmed (26 hospitals, 89 ICUs, May 2017 to Oct 2018, AIIMS with US CDC funding; Klebsiella top in BSI, Candida top in UTI; carbapenem resistance Klebsiella 72%, Acinetobacter 77%). Network renamed "Indian HAI surveillance network" (the "ICMR-AIIMS" label could not be confirmed); Candida added; citation corrected.
- 4 to 7: confirmed (SHEA 2022 compendium; IDSA 2009 CRBSI and CAUTI; WHO 2018 SSI).
- 8: confirmed (IDSA/SHEA 2021; ACG/IDSA fulminant regimen). Bezlotoxumab discontinued by its maker in Jan 2025: omission correct.
- 9 to 10: Vaishnavi IJMR 2010;131:487-99 and Walsh 2011 confirmed. AMRSN wording kept qualitative.
- 11: FIXED. IDSA 2024: OXA-48-like row adds cefiderocol as alternative; CRAB row now sulbactam-durlobactam plus a carbapenem, else high-dose ampicillin-sulbactam with a second agent.
- 12: dates match published policies (NAP-AMR 2017, colistin animal ban July 2019, ICMR AMSP 2018, Kayakalp 2015, NCDC IPC 2020).
