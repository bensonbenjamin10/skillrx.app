# Media plan: neuroicu-brain-and-nerves (Harrison's 21e ch. 307, topic 1 of 1)

One line per level-1 section: the media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures (picture pass).
This topic holds the chapter's one active lesson (`b-nicu-lesson`, prognosis after cardiac arrest from day 1 to day 5).

- `h-nicu-principles`: none. CPP is a formula and the targets a table.
- `h-nicu-icp`: 1 picture (picture pass, 18 Dec 2026): `b-nicu-icp-ct` after `b-nicu-icp-signs`, axial CT of diffuse
  swelling with slit ventricles, effaced sulci and effaced basal cisterns. A CT of uncal herniation itself was not
  found above 640 px.
- `h-nicu-hibi`: 1 picture (picture pass, 18 Dec 2026): `b-nicu-hibi-ct` after `b-nicu-predictors`, head CT after
  cardiac arrest with loss of grey-white differentiation. An MRI DWI and an EEG strip were not added (cap).
- `h-nicu-bd`: none. The examination is a list of reflexes; a picture of a patient would raise consent issues and
  teach little.
- `h-nicu-sepsis`: none. The CIP/CIM table carries the comparison; nerve conduction traces would add little at this
  depth.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| brain-swelling-ct-effaced-cisterns | https://pmc-oa-opendata.s3.amazonaws.com/PMC13815735.1/cureus-0018-00000118762-i03.webp | Axial CT: diffuse brain swelling with effaced ventricles, sulci and basal cisterns after cardiac arrest (Figure 3) | CT: Cureus 2026;18(10):e118762, CC BY 4.0, via PMC | 714cb08f38070e8e9edfaae79029bb1ac42a21e0948c17555b2db0e96e170926 |
| hibi-ct-grey-white-loss | https://pmc-oa-opendata.s3.amazonaws.com/PMC12639539.1/ytaf546f3.jpg | Head CT after cardiac arrest: loss of grey-white differentiation and sulcal effacement (Figure 3) | CT: Eur Heart J Case Rep 2025;9(11):ytaf546, CC BY 4.0, via PMC | 592d1c2ec85830afb817a45555f89d0fb3215c865c299ce7241557c06f5f2371 |

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 307 as in book.json; `source.pages` 2267-2278. No block-level pages, figure numbers
  or quotations; own words from knowledge of the chapter and the guidelines in `source.guidelines`.
- One topic for this 12-page chapter, per the task. Cross-referred, not repeated: non-convulsive status treatment
  (epilepsy-status-epilepticus), malignant MCA craniectomy (stroke-acute-treatment), sepsis recognition and treatment
  (sepsis-*), GBS (gbs-immune-neuropathies), ICU-acquired weakness definition and prevention
  (icu-critical-care-essentials).
- Tuning: 5 sections, 44 blocks, 9 questions (1, 2, 2, 2, 2), 19 cards, 1 lesson of 4 steps and 6 minutes,
  2 India blocks. Warm-up `q-nicu-herniation`, `q-nicu-ttm`.

## Verify

1. BTF 4th edition (2016): ICP threshold 22 mmHg; CPP 60 to 70; SBP 100 or more at 50 to 69, 110 or more at 15 to 49
   and over 70.
2. SIBICC 2019 tier contents as tabulated (mild hyperventilation PaCO2 32 to 35 in tier 2; hypothermia 35 to 36 and
   barbiturates and craniectomy in tier 3).
3. Hypertonic saline: sodium ceiling 155 to 160 mmol/L as common practice, not a guideline number.
4. DECRA 2011, RESCUEicp 2016 (ICP above 25), Eurotherm3235 2015, CRASH 2004 results as stated.
5. BEST TRIP (NEJM 2012) and CREVICE (J Neurotrauma 2020) citations.
6. ERC-ESICM 2021 and 2025: prevent fever above 37.7 degrees C for at least 72 hours; MAP above 65; SpO2 94 to 98%;
   prognostication at 72 hours or later; the six predictors with timings; NSE above 60 micrograms/L at 48 and/or 72
   hours; status myoclonus defined as 30 minutes or more. Check whether the 2025 update changed any predictor,
   timing or the two-or-more rule, and whether it added good-outcome indicators.
7. TTM2 (NEJM 2021): 33 degrees C vs normothermia with fever prevention, no difference.
8. AAN/AAP/CNS/SCCM 2023 (Greer DM et al., Neurology 2023): temperature 36 or more, SBP 100 or more or MAP 75 or more,
   24 hours after cardiac arrest, apnoea PaCO2 60 or more and 20 or more above baseline, ancillary tests limited to
   blood-flow studies. Number of examinations in adults (one) not stated in the note.
9. THOA 1994, Amendment 2011, Rules 2014: board composition including the alternates when no neurologist or
   neurosurgeon is available; two tests at least 6 hours apart; required request for donation and the transplant
   coordinator.
10. CIP vs CIM features (CK, direct muscle stimulation, recovery).

## Review (reviewer agent, 17 Dec 2026)

Fixed:
- Temperature after arrest: ERC-ESICM 2025 (Nolan JP et al., Intensive Care Med/Resuscitation 2025) asks to keep
  core temperature at 37.5 degrees C or below, preventing fever for 36 to 72 hours (2021 was above 37.7 for at least
  72 h). Updated `b-nicu-ttm`, `q-nicu-ttm` option C and whyRight, `c-nicu-ttm`, summary `p-ttm`. Now matches
  `arrest-resuscitation`, which already said this. Sources: Resuscitation Council UK 2025 post-resus page; Frontiers
  in Medicine 2026 review; HealthManagement.org summary.
- MAP after ROSC: 2025 default is at least 60 to 65 mmHg (was 65 or more). Updated `b-nicu-ttm`.
- Prognostication population: 2025 applies to patients not obeying commands (GCS motor below 6), not only motor 3 or
  less. Updated `b-nicu-prog-when` and algorithm node `n-coma`. Predictor list, timings, NSE above 60 at 48 and/or
  72 h and the two-or-more rule unchanged in 2025 (confirmed). 2025 adds good-outcome indicators: one sentence added
  to `b-nicu-pearl-multi`. Imaging: repeat CT at 72 to 96 h if the first is normal (RCUK 2025); table cell updated.
- THOA alternates: Amendment 2011 proviso names "a surgeon or physician and an anaesthetist or intensivist", not from
  the transplant team (India Code, amended Act 2011). Wording in `b-nicu-india-bd` corrected.

Verify list, confirmed:
1. BTF 4th ed: ICP above 22; CPP 60 to 70; SBP 100 at 50 to 69, 110 at 15 to 49 and over 70. Confirmed.
2. SIBICC 2019 tiers as tabulated. Confirmed.
3. Sodium 155 to 160 ceiling stated as unit practice, not a guideline number. Acceptable as worded.
4. DECRA 2011, RESCUEicp 2016 (ICP above 25), Eurotherm3235 2015, CRASH 2004. Confirmed.
5. BEST TRIP (NEJM 2012), CREVICE (J Neurotrauma 2020). Confirmed.
6. ERC-ESICM: see fixes above.
7. TTM2 (NEJM 2021). Confirmed.
8. AAN/AAP/CNS/SCCM 2023: temperature 36 or more, SBP 100 or MAP 75, 24 h after arrest, apnoea PaCO2 60 and 20
   above baseline, ancillary tests blood-flow only. Confirmed.
9. THOA: board of four, tests repeated after six hours (Rules 2014, Form 10); required request under section 3(1A)
   with transplant coordinator consulted and the retrieval centre informed. Confirmed.
10. CIP vs CIM features. Confirmed against standard texts.

Still uncertain: none material.

Consistency: status epilepticus pointer matches `epilepsy-status-epilepticus` (continuous EEG); glucose 140 to 180
matches `stroke-acute-treatment`; sepsis pointers match `sepsis-*`.

Pictures: one Europe PMC search tried at review (17 Dec): HTTP 503. None added; wanted list above still stands.
