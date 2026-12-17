# Media plan: E. coli, Klebsiella and resistant enteric bacilli: ESBL and CRE (chapter 161, one topic)

One line per level-1 section: what media it wants, or none and why (`docs/agents/content-media.md` §1).
0 pictures placed (Europe PMC search returned HTTP 503 throughout the builder run on 17 Dec 2026, so no candidate
could be found or licence-checked); 1 active lesson (`b-gnb-lesson`, CRE in the ICU); no video.

- `h-gnb-organisms`: none. The pathotypes are a table; a Gram stain of gram-negative rods would be decorative (it
  looks the same for every genus here).
- `h-gnb-syndromes`: one picture wanted, not placed. After `b-gnb-hvkp`: contrast CT of a hypervirulent Klebsiella
  liver abscess (multiloculated, solid-looking) or a photo of a positive string test (a mucoid strand over 5 mm
  lifted by a loop) (kind: scan or photo). Teaches the signature lesion and the bedside test. Source it when Europe
  PMC is back (query: "hypervirulent Klebsiella pneumoniae liver abscess string test"); CC BY or CC0 only.
- `h-gnb-resistance`: none. Carbapenemase classes are a table; a lateral-flow cassette photo would show a brand
  name (NG-Test CARBA 5) and is rejected by the brief.
- `h-gnb-treatment`: none; the active lesson `b-gnb-lesson` (ICU CRE, NDM plus OXA-48, ceftazidime-avibactam plus
  aztreonam) teaches the drug choice by doing.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| klebsiella-string-test | https://pmc-oa-opendata.s3.amazonaws.com/PMC12228582.1/cureus-0017-00000085438-i02.jpg | Positive string test of hypermucoviscous Klebsiella pneumoniae on blood agar (Figure 2) | Photo: Cureus 2025;17(6):e85438, CC BY 4.0, via PMC | 5eacdc8bbb61613260b783033ef1857dbd466135940231df244a863b0fac3378 |

Added by the reviewer (17 Dec 2026), block `b-gnb-string-image` after `b-gnb-hvkp`. Europe PMC still 503; found via
OpenAlex. Licence "CC BY" read from PMC12228582.1.json; 750 x 1107 px; looked at: gloved fingers, no faces, no brand
names. Rejected: a liver CT from the same paper (abscess subtle at 750 px), BMC Infect Dis 2018 string test (596 px,
under 640), Open Med 2023 CT montage (tiny panels, hospital name burned in).

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 161; `source.pages` is the whole chapter, 1261 to 1274. No block-level pages,
  figure numbers or quotations. Guidelines cited by name only.
- One topic for the chapter, as instructed. Cross-refers, without repeating: UTI notes (cystitis, pyelonephritis,
  catheters), hai-hospital-infections (infection control, CRAB, colistin policy, NAP-AMR), amoebiasis note
  (amoebic abscess), typhoid notes (Salmonella), cholera-vibrioses. The hai note's short carbapenemase table is
  consistent with `b-gnb-idsa-table` here (KPC uncommon in India; NDM: ceftazidime-avibactam plus aztreonam or
  cefiderocol; OXA-48: ceftazidime-avibactam).
- Tuning: 4 sections, 37 blocks, 9 questions (2, 2, 3, 2), 18 cards (5, 3, 5, 5), 0 pictures, 1 lesson.

## Verify

1. AMRSN wording: "most E. coli and K. pneumoniae are ESBL producers" and "carbapenem susceptibility in K.
   pneumoniae well under half": check against the latest ICMR AMRSN annual report (2023); no exact percentages
   given on purpose.
2. IDSA 2024 AMR guidance: ESBL outside the urinary tract, carbapenem preferred; ertapenem avoided in critically ill
   with hypoalbuminaemia; ESBL cystitis nitrofurantoin or TMP-SMX preferred, single-dose aminoglycoside acceptable.
3. IDSA 2024: AmpC moderate-high risk organisms = E. cloacae, K. aerogenes, C. freundii; cefepime when MIC 2 mg/L or
   less; carbapenem for MIC 4 to 8 (SDD).
4. IDSA 2024 CRE: KPC (meropenem-vaborbactam, ceftazidime-avibactam, imipenem-relebactam; cefiderocol alternative);
   NDM (ceftazidime-avibactam plus aztreonam, or cefiderocol); OXA-48-like (ceftazidime-avibactam; cefiderocol
   alternative); "enzyme not known" row is a builder synthesis for India, check it reads as IDSA-consistent.
5. MERINO (Harris PNA, JAMA 2018): 30-day mortality 12.3% piperacillin-tazobactam vs 3.7% meropenem; note says
   "about 12% against 4%".
6. hvKp: string test cut-off more than 5 mm; aerobactin and rmpA as better markers (Russo and Marr, Clin Microbiol
   Rev 2019); convergent hvKp-CRKP reported from Indian hospitals (e.g. ST23, ST2096 with OXA-232): confirm a
   citable Indian report.
7. Klebsiella liver abscess course "about 4 to 6 weeks": standard practice, not a guideline number.
8. ICMR 2022 treatment guidelines: the India block paraphrases stewardship principles (cultures first, carbapenems
   reserved, ceftazidime-avibactam with aztreonam for MBL and polymyxins for proven CRE on specialist advice);
   check the 2022 edition's exact CRE wording.
9. India block: aztreonam and ceftazidime-avibactam made in India; cefiderocol "costly and not widely available":
   check the current Indian availability of cefiderocol.
10. Intrinsic resistance list (CLSI M100 appendix): Proteus, Morganella, Providencia, Serratia to colistin;
    Proteus, Morganella, Providencia to nitrofurantoin and tigecycline.
11. ETEC described as "a major cause of childhood diarrhoea in India": confirm with an Indian source or soften.
12. Lesson: "about 7 days" for uncomplicated gram-negative bacteraemia with source control (Yahav et al., CID 2019,
    7 vs 14 days); confirm it is fair to apply to CRE.

## Reviewer (17 Dec 2026, a different agent from the builder)

Fixes made: India AMRSN block rewritten on the 2024 report with figures; ICMR block rewritten on ICMR's
carbapenem-resistant-organism guidance (was a loose paraphrase attributed to the 2022 syndromes book); newer agents
added (aztreonam-avibactam, cefepime-enmetazobactam, cefepime-zidebactam); cefiderocol "costly and not widely
available" corrected to "not yet sold in India"; vague Veeraraghavan citation removed; NDM row notes aztreonam-avibactam;
picture added. Checked with hai-hospital-infections (carbapenemase table) and uti-* notes: no contradictions.

Verify list, outcome:
1. Confirmed and updated: ICMR AMRSN Annual Report 2024 (icmr.gov.in): K. pneumoniae imipenem 31.2%, meropenem 35.1%
   susceptible (58.5% and 48.1% in 2017); cefotaxime 20.3%; E. coli ceftazidime 27.5%. K. pneumoniae genes: OXA-48
   25.6%, NDM-1 14.9%, VIM 13.8%, KPC small. Report advises ceftazidime-avibactam alone for OXA-48-only, and
   aztreonam-avibactam or polymyxin combinations for MBL with or without OXA-48. Note now cites 2024.
2-4. Confirmed against IDSA 2024 guidance (Tamma et al., CID 2024): ESBL carbapenem outside urine, meropenem or
   imipenem over ertapenem in critical illness/hypoalbuminaemia, nitrofurantoin or TMP-SMX for cystitis; AmpC
   organisms and cefepime MIC 2 or less; KPC, NDM, OXA-48 rows; enzyme-unknown row is consistent with IDSA.
5. Confirmed: MERINO 12.3% vs 3.7%.
6. String test over 5 mm, aerobactin/rmpA markers: standard (Russo and Marr 2019). Indian convergent hvKp-CRKP: not
   checked to a specific citation; the note names no strain, so left general.
7. 4 to 6 weeks: standard practice, left.
8. Replaced: ICMR CRO guidance (amrtg.icmr.org.in) puts ceftazidime-avibactam plus aztreonam, prolonged infusion,
   after synergy testing, first for NDM and NDM plus OXA-48; ceftazidime-avibactam for OXA-48-like; polymyxin plus a
   second agent as alternative. Exact document title/year on that site not stated; cited by description.
9. Corrected: cefiderocol not marketed in India; Orchid Pharma (GARDP/CHAI sublicence) targets launch Sept-Oct 2027
   (Nov 2026 report). Aztreonam-avibactam: EMA 2024, FDA 7 Feb 2025 (AbbVie); CDSCO SEC recommended Pfizer import
   (Sept 2024 report); Indian launch date not confirmed. Cefepime-enmetazobactam: DCGI approval June 2024 (Orchid).
   Cefepime-zidebactam: DCGI 27 May 2026, FDA cUTI 2026 (Wockhardt). Cefepime-taniborbactam: FDA complete response
   letter Feb 2024; later status not confirmed, so not named in the note.
10. Left as written (subset of CLSI/EUCAST intrinsic lists).
11. Not confirmed with an Indian source; left as a general statement (ETEC is a leading cause of childhood diarrhoea
    in LMICs). Uncertain.
12. 7 days for controlled-source gram-negative bacteraemia (Yahav 2019) kept; trials had few CRE.
