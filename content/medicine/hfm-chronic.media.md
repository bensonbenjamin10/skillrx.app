# Media plan: hfm-chronic (topic 2 of 2, Harrison's 21e ch. 258, Heart Failure: Management)

One line per level-1 section: what media it has, or none and why. 2 pictures placed, no video, no active lesson (the
chapter's lesson is in `hfm-acute`).

- `h-hfmc-pillars`: none. Doses and trials are a table; a picture would be decorative.
- `h-hfmc-addons`: none. Same reason.
- `h-hfmc-ef`: none. EF categories are a table; echo images belong to ch. 257.
- `h-hfmc-devices`: one picture. `b-hfmc-crt-image`, after `b-hfmc-crt-table`: two frontal chest X-rays, a
  dual-chamber pacemaker and the same patient after CRT upgrade with a third (LV) lead, all leads labelled in the
  source. Teaches what CRT adds and where the coronary sinus lead sits. Front Cardiovasc Med 2026, PMC13021445,
  Figure 3, CC BY 4.0 (licence_code "CC BY" in the PMC open-data JSON). 700 x 352 px.
- `h-hfmc-advanced`: one picture. `b-hfmc-lvad-image`, after `b-hfmc-lvad`: chest X-ray with an LVAD pump at the LV
  apex (A), driveline, a mitral sewing ring (B), sternal wires and an ICD. Teaches what an LVAD is and where the
  driveline runs. J Surg Case Rep 2026, PMC13336782, Figure 2, CC BY 4.0. 800 x 800 px. No brand name or face shown.

Picture status: both imported as previews only (ids `hfm-crt-upgrade-cxr`, `hfm-lvad-cxr`); the confirm step was
left for the admin. The `asset.sha256` in each block is the sha256 of the downloaded source file and must be checked
against the confirmed library card (repin width, height and sha256 if they differ). Credit and title in the blocks
equal the preview cards.

## Drafting notes (builder, 14 Dec 2026)

- Source: Harrison's 21e ch. 258, `source.pages` 1940 to 1953. No block-level pages, figures or quotations.
- Tuning: 5 sections, 47 blocks, 11 questions (3, 2, 2, 2, 2), 21 cards (5, 5, 3, 4, 4), 2 pictures. Warm-up
  `q-hfmc-sequence`, `q-hfmc-crt`.
- Consistent with `hf-pathophysiology` (ch. 257): HFmrEF 41 to 49%, HFimpEF keeps treatment.

## Verify

1. Start and target doses in `b-hfmc-pillars-table` (ESC 2021 table of evidence-based doses).
2. Titration limits: creatinine up to 50% or about 3 mg/dL (266 micromol/L), potassium to 5.5; act above 3.5 mg/dL
   creatinine; potassium 5.5 to 6.0 halve, above 6.0 stop (ESC practical guidance).
3. ACC/AHA 2022 ARNI preference (class I, switch from ACEi); ESC 2021 ARNI first line class IIb.
4. Vericiguat class IIb in both guidelines; EF below 45% (VICTORIA).
5. ESC 2023: IV iron class I (symptoms, QoL) and IIa (HF hospitalisation); SGLT2i class I in HFmrEF and HFpEF;
   ESC 2021 class IIb for ARNI, ACEi, ARB, BB, MRA in HFmrEF.
6. Digoxin level 0.5 to 0.9 ng/mL; "about half" of HF patients iron deficient.
7. CRT class table (ESC 2021) and the AV-block-CRT-over-RV-pacing recommendation (ESC 2021 pacing).
8. ICD: ischaemic class I, non-ischaemic IIa (ESC 2021); 40-day post-MI rule.
9. TRED-HF "nearly half relapsed within 6 months" (reported about 44%).
10. Transplant median survival "more than 12 years" (ISHLT registry); MOMENTUM 3 phrasing "most patients alive at 2
    years" kept qualitative.
11. India: generic sacubitril/valsartan, empagliflozin and dapagliflozin on the Indian market after patent expiry
    and the price fall stated generally (dates not given); "a few hundred heart transplants a year" and the Tamil
    Nadu and Kerala lead; K-SOTTO and TRANSTAN names; NLEM 2022 list of the cheap drugs (check carvedilol,
    metoprolol, spironolactone, digoxin).
12. FINEARTS-HF (2024), STEP-HFpEF, SUMMIT described as post-guideline evidence.

## Reviewer check (14 Dec 2026, separate agent)

Confirmed against ESC 2021 HF and pacing guidelines, ESC 2023 focused update, ACC/AHA/HFSA 2022: items 1 (doses), 3,
4, 5, 6, 7 (CRT table and AV-block CRT over RV pacing), 8 (ICD class I ischaemic, IIa non-ischaemic; 40 days post-MI),
9 (TRED-HF 44% at 6 months), 10 (ISHLT median survival about 12 years), 12. Item 11: NLEM 2022 PDF checked; it lists
furosemide, enalapril, ramipril, metoprolol, spironolactone, digoxin, but **not carvedilol** (removed from the NLEM
sentence; now "cheap generics too"). Generic ARNI/SGLT2i dates and Indian transplant numbers left qualitative.

Fixed: titration table creatinine row now follows ESC practical guidance (halve above about 3 mg/dL or a rise over
50%; stop at 3.5 mg/dL or more); LVAD antithrombotic text updated for ARIES-HM3 (JAMA 2023: aspirin omission with
warfarin was non-inferior and reduced bleeding); SGLT2i "class I across EF range" now attributed to ESC 2023 (ACC/AHA
2022 IIa in HFpEF).
