# Media plan: syncope-approach (Harrison's 21e ch. 21, Syncope, topic 1 of 1)

One line per level-1 section. 1 picture placed (reused). This topic holds the chapter's one active lesson
(`b-sy-lesson`, sorting risk features and taking an exertional faint with bifascicular block to a decision).

- `h-sy-what`: none. The syncope vs seizure comparison is a table; a video of induced syncope with myoclonic jerks
  would teach the "jerks are not a seizure" point (want for a later video pass).
- `h-sy-first`: one picture, `b-sy-brugada-image` after `b-sy-ecg`: type 1 Brugada ECG. Reused from
  `vt-polymorphic-vf`: same file, title and credit copied exactly. Why: the arrhythmic ECG after a faint at rest that
  is easiest to miss. Other ECGs in the table (AV block, pre-excitation, long QT) are pictured in their own notes.
- `h-sy-risk`: none. Risk features and scores are tables; the lesson carries the decision.
- `h-sy-treat`: none. Treatment and driving advice are words and a table.

## Notes this topic points to (by title, not repeated)

AV block (`brady-av-block`), sick sinus syndrome (`brady-sinus-node`), VT (`vt-sustained`), polymorphic VT, long QT
and Brugada (`vt-polymorphic-vf`), SVT and WPW (`svt-paroxysmal`), aortic stenosis (`as-diagnosis`), HCM
(`cmp-hcm-restrictive`), PE (`vte-diagnosis`), tamponade (`peri-effusion-constriction`), dissection
(`aorta-aneurysm-dissection`), sudden cardiac death and the ICD (`arrest-scd-causes`), epilepsy
(`epilepsy-classification-diagnosis`), Parkinson's autonomic features (`pd-nonmotor-care`).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| brugada-type1-ecg (already imported for vt-polymorphic-vf; reuse) | https://pmc-oa-opendata.s3.amazonaws.com/PMC13597884.1/fcvm-13-1902265-g002.webp | ECG with coved ST elevation and T-wave inversion in V1 and V2, type 1 Brugada pattern (Figure 2) | ECG: Front Cardiovasc Med 2026;13:1902265, CC BY 4.0, via PMC | 71a86987eb8760bed7394b6ca9818c02e9a1eca5857eb5fec3fd5b6f30b1884e |

No new register row: the picture is already in the image register under its first use.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 21; `source.pages` 152 to 158. Own words.
- Tuning: 9 questions (2 to 3 per section), 18 cards (4 to 5 per section), 1 picture, 1 lesson of 4 steps and 6 minutes. Warm-up
  `q-sy-seizure`, `q-sy-risk`.

## Verify

1. ESC 2018 orthostatic definitions: classical (20/10 or SBP under 90 within 3 min), initial (over 40/20 within 15 s),
   POTS (30 bpm, 40 at 12 to 19, or over 120, within 10 min); neurogenic OH pulse rise under 15.
2. ESC 2018 high-risk ECG list: QTc over 460 ms on repeated ECGs; pauses over 3 s; bradycardia under 40.
3. Canadian Syncope Risk Score items, points and bands (-3 to 0 very low or low; 1 to 3 medium; 4 or more high).
4. San Francisco Syncope Rule (Quinn 2004) items; "lost sensitivity on outside validation" kept general.
5. ESC 2018 statement that risk scores do not outperform clinical judgement and should not be used alone.
6. Monitoring by frequency: Holter if at least weekly; external loop recorder within about 4 weeks.
7. Treatment classes: counter-pressure manoeuvres; fludrocortisone and midodrine; pacing over 40 with documented
   asystole; beta-blockers not recommended in reflex syncope; OH salt 10 g and water 2 to 3 L; head-up over 10 degrees.
8. ESC 2018 driving table, each cell (private and professional; pacemaker 1 week for Group 1).
9. India: CMVR 1989 Form 1 self-declaration wording on loss of consciousness or giddiness; Form 1-A required for
   transport vehicles and over-40 applicants. NCDC National Action Plan on Heat Related Illnesses (2021) lists heat
   syncope.
10. Lesson step: CSRS with axis +1, QRS over 130 ms +1, ED diagnosis cardiac +2 = 4 (high).

## Review notes (reviewer agent, 17 Dec 2026)

Confirmed against ESC 2018 syncope: (1) orthostatic definitions, initial OH, POTS incl. 40 bpm at 12 to 19; neurogenic OH pulse rise under 15. (2) Major ECG features (QTc over 460 ms repeated; pauses over 3 s; brady under 40; Brugada type 1). (5) Scores no better than judgement. (6) Holter at least weekly; ELR within 4 weeks. (7) Counter-pressure, fludrocortisone, midodrine, pacing over 40 with documented asystole, no beta-blockers; OH water 2 to 3 L, NaCl 10 g, head-up over 10 degrees. (8) Driving table. (3) CSRS items and points (Thiruganasambandamoorthy CMAJ 2016), bands -3 to 0 / 1 to 3 / 4 or more. (4) SFSR CHESS (Quinn 2004). (10) Lesson score 4 correct. (9) CMVR Form 1 asks about epilepsy and sudden attacks of loss of consciousness or giddiness (state transport Form 1); Form 1-A for transport vehicles and over 40. NCDC NAP-HRI 2021 lists heat syncope.
Fixed: pre-excitation row marked as a minor ESC feature (high risk only with an arrhythmic story); driving Group 2 for drug-treated arrhythmia vs ablation separated.
Cross-references: all 14 slugs exist. Picture: sha256 matches, 1599 x 892; title and credit identical to `vt-polymorphic-vf`; looked at it: coved ST elevation V1 to V2, sinus rhythm.
