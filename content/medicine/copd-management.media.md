# Media plan: managing COPD, stable disease and exacerbations (topic 2 of 2)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). No pictures, no
video, and the chapter's one active lesson (`b-cpm-exac-lesson`: choose the oxygen, read the gas, sort the treatments,
judge NIV at 2 hours).

- `h-cpm-start`: none placed. A labelled photo or drawing of inhaler technique (pMDI with spacer vs dry powder
  inhaler, breath speed marked) would teach; open-licence photos found tend to show faces or brand names. A Decode-style
  redraw is the right fill later.
- `h-cpm-followup`: none. The follow-up path is an algorithm block and ICS indications a table.
- `h-cpm-nondrug`: none. LTOT criteria are a table; an oxygen concentrator photo would be decorative.
- `h-cpm-exac`: the active lesson `b-cpm-exac-lesson` (4 steps, 5 minutes). A photo of NIV with a full-face mask
  would show a face; not sought.

## Drafting notes (author, 14 Dec 2026)

- Source: Harrison's 21e, chapter 292; `source.pages` 2180 to 2189. No block-level pages, figure numbers or
  quotations. Written from knowledge of the chapter, GOLD 2025 and GOLD 2026, ICS/NCCP 2013, the Rome proposal and the
  ERS/ATS NIV guideline; no book PDF.
- Scope: diagnosis, grades, ABE groups and AATD are topic 1 (`copd-diagnosis`). The two topics use the same cut-offs:
  eosinophils 100 and 300, group E = 1 or more moderate or severe exacerbations (GOLD 2026 onward).
- Tuning: 4 sections, 40 blocks, 10 questions (2, 3, 2, 3), 19 cards (4, 5, 5, 5), 1 lesson, no pictures.

## Verify

1. GOLD 2026 follow-up algorithm: does it add mepolizumab beside dupilumab for eosinophils 300 or more on triple
   therapy, and does it keep "chronic bronchitis" as a condition for dupilumab only? (`b-cpm-followup` node n-triple,
   `i-mepolizumab`, summary `p-bio`.) If GOLD 2026 does not list mepolizumab, cut it to "approved in some countries".
2. Ensifentrine: dose (3 mg nebulised twice daily) left out; check GOLD's position (symptom add-on, not in the
   algorithm?) and FDA approval June 2024.
3. Dupilumab "about a third" fewer exacerbations (BOREAS 30%, NOTUS 34%).
4. Pneumococcal (PCV20 or PCV21, or PCV15 then PPSV23), RSV (60 or more, or younger with chronic heart or lung disease),
   zoster from 50: GOLD 2025 vaccine table.
5. Rehabilitation "within about 4 weeks of discharge" and "not during the admission" (GOLD and BTS); left as about.
6. Home NIV PaCO2 threshold "around 53 mmHg" (HOT-HMV entry 7 kPa; GOLD wording 52 or 53).
7. Rome proposal thresholds: VAS 5, RR 24, HR 95, SpO2 92% or fall above 3 points, CRP 10 mg/L; severe = PaCO2 above
   45 and pH below 7.35.
8. NIV "below a pH of about 7.25, start where intubation is at hand" (BTS/ICS 2016 adult NIV guideline).
9. Antibiotic duration 5 to 7 days (GOLD says 5 to 7); Pseudomonas risk factors list.
10. India: National Tobacco Quit Line number 1800-11-2356; mCessation; PMUY refill gap; adult vaccines not in the
    national programme; ICS/NCCP 2013 position on theophylline as a low-cost alternative; generic inhalers on NLEM
    2022 (which ones).
11. ICS and TB risk "in some Asian studies" (Korean and Taiwanese cohorts); kept general.
12. Azithromycin regimens 250 mg daily (Albert 2011) or 500 mg three times weekly (COLUMBUS); "less effect in current
    smokers".

## Review (reviewer agent, 14 Dec 2026)

Checked against GOLD 2027 (released Nov 2026, the latest), GOLD 2026, ICS/NCCP(I) 2013, the Rome proposal and BTS/ERS-ATS NIV guidance.
Fixed: group A now starts a LAMA (GOLD 2027; short-acting if a LAMA cannot be had); group E is 1 or more moderate or
severe exacerbations (GOLD 2026); follow-up node n-triple now asks only eosinophils 300 or more, then dupilumab if
chronic bronchitis or mepolizumab with or without it (GOLD 2026/2027); RSV vaccine from 50 (GOLD 2026); GOLD 2025
references updated to GOLD 2027.

Confirmed: (1) mepolizumab in GOLD 2026 and 2027 algorithm, chronic bronchitis needed for dupilumab only (GOLD 2026 key
changes, goldcopd.org; Healio, epocrates GOLD 2027 summaries). (2) ensifentrine: GOLD dyspnoea path "consider adding
ensifentrine"; dose left out. (3) BOREAS 30%, NOTUS 34%. (4) PCV20/21 or PCV15 then PPSV23; RSV from 50. (7) Rome
thresholds match Celli 2021. (9) 5 to 7 days. (10) Quit line 1800-11-2356 (NTCP). (12) Albert 2011, COLUMBUS regimens.
Still uncertain: whether GOLD 2026/2027 changed the ICS "factors to consider" figure (row "2 or more moderate
exacerbations" kept as GOLD 2025 wording); (5), (6), (8), (11) left as approximate wording.

## Review, completed (second reviewer agent, 15 Dec 2026)

Re-checked the earlier reviewer's edits; all kept. Group A LAMA, short-acting if a LAMA is unavailable or unaffordable,
and biologics (dupilumab with chronic bronchitis, mepolizumab regardless) confirmed for GOLD 2027 (epocrates GOLD 2027
summary; HCPLive 9 Nov 2026). RSV from 50 confirmed for GOLD 2026 (UMN pharmacy summary). ICS "factors to consider"
row resolved: GOLD 2026 keeps "2 or more moderate exacerbations a year" as strongly favouring ICS and 1 moderate as
favouring (Practice Nurse GOLD 2026 summary); table row b-cpm-ics kept. No further errors found.
