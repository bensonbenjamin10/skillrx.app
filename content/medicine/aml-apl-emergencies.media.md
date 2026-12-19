# Media plan: APL and the emergencies of AML (topic 2 of 2, chapter 104)

One line per level-1 section: its media, or none and why (`docs/agents/content-media.md` §1). 0 pictures (the one
placed was dropped at review, see below), no video, and the chapter's one active lesson (`b-apl-lesson`: one APL patient from the emergency room to day 9,
sorting first-hour actions, scoring Sanz risk, choosing induction and treating differentiation syndrome).

- `h-apl-recognise`: none. The candidate smear (PMC13722898 Fig 1) was dropped at review: it is not a credible
  photomicrograph (glossy capsule-shaped "Auer rods" with highlights lying on the nuclei, uniform rendered granules,
  many rods where the case text says "occasional"; looks generated or illustrated). The smear text carries it; a
  verified real APL smear can be added in a later media pass.
- `h-apl-first`: none. The actions are a pearl, a text and a trap; the lesson's sort step practises them.
- `h-apl-treat`: none. Regimens and toxicity are text and a list; an ECG of a long QT would be generic.
- `h-apl-ds`: the active lesson (5 minutes, 4 steps). A chest film of differentiation syndrome would look like any
  bilateral infiltrate and would not teach the diagnosis, which is clinical.
- `h-apl-emerg`: none. Leukostasis and TLS are a text and a criteria table; febrile neutropenia is a time-to-antibiotic
  rule.

## Pictures to import

None. `apl-smear-faggot-cell` (sha256 454a0a10...) was removed by the reviewer on 15 Dec 2026; do not import it.

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 104 (pages 809 to 817, whole chapter). No block-level pages or quotations.
- Cross-references: no oncology-emergencies or tumour lysis note exists in content/medicine (grep, 15 Dec 2026);
  TLS is taught here and electrolytes are referred to the notes on potassium disorders (`lytes-potassium`) and on
  hypocalcaemia (`calcium-hypocalcaemia`); the shock bundle to `sepsis-management`. If an onc-emergencies note is
  written later, it should point here for APL and leukostasis.
- Tuning: 35 blocks, 8 questions (at most 3 per section), 17 cards, 1 picture, 1 active lesson (4 steps, 5 min).

## Verify

1. APL about 10% of AML; cure over 90% after the early phase; early death 5 to 10% in trials and higher in
   population data.
2. ELN 2019 APL supportive targets: platelets above 30,000 to 50,000, fibrinogen above 100 to 150 mg/dL.
3. Sanz risk groups and that intermediate (WBC 10,000 or less, platelets 40,000 or less) gets ATRA with ATO.
4. High-risk regimen: ATRA + ATO + idarubicin (AML17 / APOLLO) or gemtuzumab; AIDA as alternative.
5. "Maintenance not needed after ATRA with arsenic" (APL0406 had none in the ATRA-ATO arm).
6. ATO QT rule (hold above 500 ms; potassium above 4, magnesium high-normal; label says magnesium above 1.8 mg/dL).
7. Differentiation syndrome: about a quarter of patients; dexamethasone 10 mg IV twice daily; prophylactic steroid
   for WBC above 10,000 (ELN 2019 suggests prednisone 0.5 mg/kg from day 1).
8. CMC Vellore single-agent ATO (Mathews V, JCO 2010): wording "long-term cure in most low-risk patients".
9. Cairo-Bishop adult values (uric acid 8, potassium 6, phosphate 4.5 mg/dL, calcium 7 mg/dL) and the AML risk
   strata for TLS (WBC 100,000, or 25,000 to 100,000 with LDH 2x ULN).
10. Fluids 2.5 to 3 L/m2 a day; electrolytes every 6 to 12 hours in high risk.
11. IDSA fever definition (38.3 once, 38.0 for an hour) and the 4 to 7 day persistent-fever antifungal trigger.
12. Indian carbapenem-resistance statements and the named escalation options (colistin; ceftazidime-avibactam with
    aztreonam) against ICMR 2019/2022.

### Reviewer checks (15 Dec 2026)

Confirmed against Sanz MA et al, ELN APL recommendations (Blood 2019): Sanz groups, ATRA+ATO for non-high risk
(Lo-Coco F, APL0406, NEJM 2013), supportive targets (platelets 30,000 to 50,000, fibrinogen 100 to 150), no
maintenance after ATRA+ATO, DS incidence and dexamethasone 10 mg IV twice daily, pausing drugs only if severe; ATO
label (QTc above 500 ms hold, K above 4, Mg above 1.8); Mathews V, JCO 2010 (CMC Vellore). Cairo-Bishop 2004 lab and
clinical TLS confirmed; **fixed** AML TLS risk row (Cairo 2010 consensus: WBC 25,000 to 100,000, or under 25,000 with
LDH 2x ULN, is intermediate risk, not high) and made the 25% change apply to each analyte. IDSA 2010 fever definition
and 4 to 7 day antifungal trigger confirmed. Item 12 (ICMR escalation options) kept as general wording.
