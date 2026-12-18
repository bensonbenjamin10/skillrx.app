# Media plan: urticaria, wheals, chronic urticaria and the treatment ladder (ch. 352, topic 1 of 2)

Harrison's 21e, chapter 352; `source.pages` 2719 to 2726 (whole chapter; 8 pages, two topics). No block-level pages,
figure numbers or quotations. 2 pictures placed, no video, no active lesson (the chapter's one lesson is in
`urticaria-angioedema-rhinitis`).

- `h-urc-what`: one picture. `b-urc-solar-image`, after `b-urc-types`: confluent wheals on both sun-exposed
  forearms ending at a sharp edge (solar urticaria; kind photo). Teaches what wheals look like and that the trigger
  sets the type. No face; a bracelet and rings are visible, no brand. A cholinergic urticaria trunk photo
  (PMC13658615 Fig 1) was rejected: ECG electrodes carry a brand name.
- `h-urc-workup`: one picture. `b-urc-derm-image`, after `b-urc-inducible`: FricTest provocation on an upper arm,
  positive (linear wheals) and negative under treatment (kind photo). Teaches the commonest inducible urticaria and
  its provocation test.
- `h-urc-ladder`: none. The ladder is an algorithm block; UAS7 and UCT are scores.
- `h-urc-new`: none. Drug mechanisms are text; a pack photo would be decorative and branded.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| solar-urticaria-forearms | https://pmc-oa-opendata.s3.amazonaws.com/PMC13640503.1/PHPP-42-e70127-g001.webp | Solar urticaria on both forearms after sun exposure (Figure 1) | Photo: Photodermatol Photoimmunol Photomed 2026;42(6):e70127, CC BY 4.0, via PMC | f9fb38715f518ad95bcc7ec1900a79caf1f88caa5d2f9b87df13a767c785932c |
| dermographism-frictest-arm | https://pmc-oa-opendata.s3.amazonaws.com/PMC13646881.1/JDE-53-1525-g003.webp | Symptomatic dermographism on FricTest provocation, before and during treatment (Figure 3) | Photo: J Dermatol 2026;53(10):1525-8, CC BY 4.0, via PMC | beb7f858c8f6a3bbd0ca2cabfa1566075b614f7d6e7745753ad3136c45828268 |

994 × 746 px and 996 × 713 px. Licences checked in the PMC open-data JSON: `license_code` "CC BY" for both. Neither
file is used by another note (sha256 grep, 15 Dec 2026).

## Drafting notes (builder, 15 Dec 2026)

- Scope: wheal and angioedema, mast-cell mechanism, classification, acute urticaria and when it is anaphylaxis
  (cross-referred to `anaphylaxis-recognition-treatment`), CSU autoimmunity and tests, inducible types, mimics,
  EAACI 2021 ladder, omalizumab endotypes, ciclosporin, special groups, dupilumab and remibrutinib, Indian practice.
  Angioedema without wheals, HAE, ACE inhibitor angioedema and allergic rhinitis are in `urticaria-angioedema-rhinitis`.
- Tuning: 4 sections, 38 blocks, 8 questions (2, 3, 2, 1), 17 cards (4, 5, 5, 3), 2 pictures, no lesson.

## Verify

1. EAACI/GA²LEN/EuroGuiDerm/APAAACI 2021 (Zuberbier et al., Allergy 2022;77:734): ladder steps, 2 to 4 week
   intervals, omalizumab 300 mg every 4 weeks with updosing or shortened interval, "within 6 months" before
   ciclosporin, ciclosporin up to 5 mg/kg, steroid courses up to 10 days; tests (CBC, CRP or ESR, total IgE,
   IgG anti-TPO); montelukast removed from the algorithm.
2. Epidemiology: lifetime "up to a fifth"; chronic point prevalence "up to about 1%"; female 2:1; peak 20 to 40.
3. "About half" of chronic urticaria with both wheals and angioedema; acute urticaria cause found "in about half".
4. UAS7 0 to 42; UCT 0 to 16, below 12 poorly controlled, 16 complete control.
5. Ciclosporin works "in about two thirds" of omalizumab non-responders; type IIb responds better.
6. Delayed pressure urticaria onset "4 to 8 hours" after pressure.
7. Dupilumab: FDA approval for CSU (April 2025, age 12 and over, LIBERTY-CUPID); benefit in omalizumab-naive
   patients. Remibrutinib: FDA approval for CSU (September 2025, adults, 25 mg twice daily; REMIX-1/2). Indian
   approval and availability of both: not stated, left to the prescriber; check.
8. India block: Godse K et al., Indian J Dermatol 2018;63(1):2-15 citation details; "Indian centres have reported
   good results with lower or spaced omalizumab doses" (find a named Indian study or soften); IADVL task force name.
9. Omalizumab licensed from 12 years for CSU; anaphylaxis risk wording ("rare").

## Reviewer check (15 Dec 2026)

- New source: the international urticaria guideline 2024 update (Zuberbier et al., Allergy 2026, doi
  10.1111/all.70210). Keeps the ladder (antihistamine, updose to 4x, omalizumab, ciclosporin); adds dupilumab and
  remibrutinib as add-on options beside omalizumab (dotted lines, may be off-label); CBC and CRP/ESR for all, total
  IgE and IgG anti-TPO "may be considered" in specialist settings; rescue steroid courses 3 to 5 days; cetirizine
  preferred in pregnancy. Ladder node, tests list, question q-urc-tests, cards, steroid wording and references
  updated to match.
- Confirmed: dupilumab FDA CSU April 2025 (12 and over); remibrutinib FDA 30 Sept 2025 (adults, 25 mg twice daily),
  then EU, UK (MHRA Aug 2026) and Canada; no Indian approval found (text leaves it to the prescriber). UAS7 0 to 42;
  UCT under 12 poor, 16 complete. Omalizumab from 12 years. Godse K et al., Indian J Dermatol 2018;63(1):2-15.
- Fixed: BTK memory cue called BTK a "brake" (it carries the signal); ciclosporin "two thirds" softened; Indian
  low-dose omalizumab claim softened (no named study); unverifiable "IADVL task force" source removed.
