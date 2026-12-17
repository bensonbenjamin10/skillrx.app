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

None.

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
