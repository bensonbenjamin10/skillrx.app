# Media plan: treating and preventing infective endocarditis (topic 3 of 3)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). No pictures:
this topic is regimens and decisions, which tables and algorithms teach.

- `h-iet-principles`: none. Principles and empirical therapy are prose and a table.
- `h-iet-strep`: none. Regimens are a table; the VanA mechanism is one line.
- `h-iet-staph`: none. Regimens are a table.
- `h-iet-oral`: none. Criteria are a list in prose.
- `h-iet-surgery`: none. Indications and timing are a table; the neurological timing decision is the algorithm
  `b-iet-neuro-algorithm`.
- `h-iet-antithrombotic`: none. Decisions in prose; a picture of a device would decorate.
- `h-iet-prevention`: none. Who gets prophylaxis is prose; the regimen is a table.

## Drafting notes (author, 13 Dec 2026)

- Source: Harrison's 21e, chapter 128 as in book.json; `source.pages` is the chapter's whole range 1027-1040,
  **unverified**. No block-level pages, figure numbers or quotations. Regimens and numbers come from ESC 2023 and
  AHA 2015 (and AHA 2021 for prophylaxis), from the author's knowledge: the guideline checklist marks the
  pathogen-directed regimens "not confirmed", so **every dose below is a verify point for the reviewer**.
- Material moved from the pilot under new ids: `b-ie-principles` → `b-iet-principles`; `b-ie-regimens` → split into
  `b-iet-strep-table` and `b-iet-staph-table`; `b-ie-mssa-trap` → `b-iet-mssa-trap`; `b-ie-oral` → `b-iet-oral`
  (trial name moved to the resident-only `b-iet-poet`); `b-ie-surgery` → `b-iet-surgery-table` (now with timing);
  `b-ie-surgery-pearl` → `b-iet-surgery-pearl`; `b-ie-prophylaxis` → `b-iet-prophylaxis` (adds old vs new and the
  ESC 2023 list); `b-ie-rhd-trap` → `b-iet-rhd-trap` (adds the benzathine point); `b-ie-rhd-india` →
  `b-iet-rhd-india`; the prophylaxis half of the pilot's `b-ie-india` → `b-iet-rhd-india`. Questions `q-ie-mssa` →
  `q-iet-mssa` (whyRight now gives ESC 4 to 6 weeks and AHA 6; answer unchanged), `q-ie-surgery` → `q-iet-surgery`,
  `q-ie-prophylaxis` → `q-iet-prophylaxis`.
- Landmark trials named once in resident-only blocks: POET (`b-iet-poet`), EASE (`b-iet-ease`). The aspirin RCT
  (Chan 2003) and Cosgrove 2009 are described, not named.
- Units: creatinine in mg/dL first; drug levels, MICs and CRP cut-offs for POET kept in mg/L by convention (CRP given
  as mg/dL first with mg/L in brackets).
- Coverage left out: valve surgery technique (surgery chapters, per the pack). Transcatheter-procedure prophylaxis
  regimens (checklist §1, amoxicillin-clavulanate 2.2 g IV): left out as perioperative prophylaxis, not IE
  prevention for learners; CIED cefazolin 1 g IV is taught. Medico bank keys (Q 35720, 19773, 32267) were not read:
  the reviewer's bank cross-check.
- Examiner questions answered here: W1 (empirical), W2, W3, W5, W6, W7, W8, V2, V4, V5, V6, T2, T3, T4, T6.
- Verify: (1) every dose and duration in `b-iet-empirical`, `b-iet-strep-table`, `b-iet-staph-table` against ESC 2023
  tables (MIC cut-offs 0.125 and 0.25 to 2 mg/L; ceftriaxone 2 g 12-hourly with ampicillin; gentamicin 2 weeks in
  enterococcal IE; vancomycin plus gentamicin for 6 weeks in enterococcal penicillin allergy; MSSA 4 to 6 weeks vs AHA
  6; daptomycin 10 mg/kg and whether ESC 2023 pairs it with a second drug; rifampicin 900 mg/day in 2 or 3 doses and
  the 3 to 5 day delay; 2-week right-sided MSSA regimen still in ESC 2023). (2) Empirical regimens are class IIa C
  (checklist) and are labelled "a weaker, expert-opinion recommendation". (3) Coxiella, Bartonella, Brucella and
  T. whipplei regimens and durations; Candida and Aspergillus choices. (4) Colonoscopy for E. faecalis IE: ESC 2023
  recommendation strength. (5) Vancomycin AUC 400 to 600 mg·h/L comes from the 2020 vancomycin consensus, not ESC;
  ESC may still quote troughs. (6) POET criteria (afebrile over 2 days, CRP below 25% of peak or below 20 mg/L, white
  cells below 15 × 10⁹/L) and the example oral pairs; ESC 2023 class (IIa in the examiner file, not confirmed).
  (7) Surgery table: indications and timing follow ESC 2023 as remembered; classes deliberately not stated; the large-vegetation-alone row is "a weaker recommendation" (IIb per examiner V2, not confirmed); "earlier
  guidance reserved surgery for much bigger isolated vegetations" (ESC 2015) to confirm. (8) Intracranial
  haemorrhage: about 4 weeks' delay and ESC 2023's allowance for earlier surgery (class to confirm). (9) Mechanical
  valve: switch to UFH (ESC 2023); AHA 2015 advises stopping all anticoagulation for about 2 weeks in S. aureus PVE
  with a CNS embolus, which is why the question uses a streptococcal case; the reviewer should decide whether to
  teach the AHA position. (10) CIED: 4 to 6 weeks of antibiotics, re-implant after 72 hours of negative cultures or
  about 2 weeks with valve involvement (ESC 2023 / EHRA 2020). (11) Prophylaxis high-risk list: VAD under ESC 2023,
  cardiac transplant with valvulopathy under AHA 2021, cephalexin 2 g, ESC 2023 intermediate-risk group (RHD,
  bicuspid, degenerative, CIED, HCM) and its class; ESC 2023 upgrade from IIa to class I is confirmed in the checklist.
  (12) India: the ICMR 2019 guideline is cited only for cultures before antibiotics and de-escalation; that IV
  cloxacillin is often unavailable in India is an examiner-file observation, not from ICMR. Indian practice on
  dental prophylaxis in native RHD stays an open point from the pilot (sources IAP 2008, Bobhate and Pinto 2008).
  (13) Thrombectomy "may be considered", thrombolysis "not recommended" (checklist §6, class not confirmed).
- Tuning: within it (11 questions, 27 cards, no media, no lesson).
