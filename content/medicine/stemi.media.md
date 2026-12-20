# Media plan: stemi (topic 1 of 2: STEMI, recognise it and open the artery)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). Reviewed with the
note. 0 pictures placed; 4 planned. Per the chapter brief, no `image` or `media-slot` blocks are written: the content
head sources each picture and inserts it as its block at the place named below. This topic holds the chapter's one
active lesson (`b-stemi-lesson`, time-critical STEMI decisions at a hospital with no cath lab).

- `h-stemi-what`: one picture.
  1. `b-stemi-wavefront-image`, after `b-stemi-patho`. Own Decode-style schematic (origin `own`): a cross-section of
     the left ventricular wall below an occluded coronary artery, drawn at three times (about 40 minutes, 3 hours,
     6 hours) with the necrosis spreading from subendocardium to epicardium; a label for salvageable muscle shrinking
     with time. Why: "time is muscle" is a picture before it is a sentence, and it explains why the first 2 to 3 hours
     matter most.
- `h-stemi-ecg`: two pictures.
  2. `b-stemi-inferior-ecg-image`, after `b-stemi-territories`. A real 12-lead ECG (open licence, e.g. LITFL CC BY-SA
     with permission per ADR-0011, or Wikimedia) of an acute inferior STEMI: ST elevation in II, III, aVF with
     reciprocal depression in I and aVL. Labels on the elevated and reciprocal leads. Why: reading contiguous leads
     and reciprocal change is a visual skill, and the ECG strip is what exams show.
  3. `b-stemi-equivalents-image`, after `b-stemi-equivalents`. Own schematic of four single-beat panels side by side:
     posterior MI (V2 with horizontal ST depression and tall R), de Winter (V3 with upsloping J-point depression and a
     tall T), LBBB with concordant ST elevation (V5), and Wellens type A and B T waves (V2, labelled "not STEMI").
     Why: the equivalents differ only in shape, which a drawing shows at a glance and a paragraph does not.
- `h-stemi-reperfusion`: one picture.
  4. `b-stemi-timeline-image`, after `b-stemi-targets`. Own flowchart (origin `own`, kind `flowchart`): a horizontal
     timeline from first medical contact: ECG at 10 minutes; branch at "PCI within 120 minutes?"; yes to wire crossing
     (60 minutes in a PCI centre, 90 with transfer); no to lytic bolus at 10 minutes, ECG at 60 to 90 minutes, then
     rescue PCI or angiography at 2 to 24 hours. Why: the targets are a sequence of clocks, and the reader remembers
     the shape of the timeline better than a table of numbers. Must not repeat the algorithm block: a timeline, not a
     decision tree.
- `h-stemi-drugs`: none. Doses are a table already; a picture would add nothing.

## Drafting notes (author, 14 Dec 2026)

- Source: Harrison's 21e, chapter 275 as in book.json; `source.pages` is the chapter's whole range 2053-2065. No
  block-level pages, figure numbers or quotations; written in our own words from knowledge of the chapter and the
  guidelines named in `source.guidelines`.
- Scope kept to topic 1 of the brief. Left to `stemi-complications-secondary`: RV infarct management, arrhythmias and
  heart block, Killip and cardiogenic shock, mechanical complications, LV thrombus, pericarditis and Dressler, and all
  secondary prevention. Topic 1 names RV infarction only as a reason to withhold nitrates, and Killip only for IV
  beta-blockers.
- Verify: (1) ESC 2023 half-dose tenecteplase at 75 or older (STREAM-2). (2) The ACC/AHA 2025 targets (first contact
  to device 90 minutes, 120 with transfer; door to needle 30 minutes) as written. (3) Tenecteplase weight bands
  (30 mg under 60 kg to 50 mg at 90 kg or more). (4) Ischaemic stroke window: 6 months (ESC) vs 3 months (ACC/AHA).
  (5) India block: CREATE and Tamil Nadu programme findings are written qualitatively, with no figures; "several years
  younger" left unquantified. (6) PM-JAY coverage of primary PCI stated generally.
- Tuning: within it (10 questions, 2 to 3 per section; 18 cards, 3 to 5 per section; 0 pictures written, 4 planned;
  one lesson of 5 steps and 6 minutes, closing its section). Warm-up: `q-stemi-posterior`, `q-stemi-strategy`, each
  re-asked after its last teaching block. Aliases avoid the printed chapter title.

## Reviewer check (second agent, 14 Dec 2026)

Verify list, item by item:
1. Half-dose tenecteplase: ESC 2023 text says "a half-dose of tenecteplase should be considered in patients >75 years"
   (STREAM-2). Was "at 75 or older"; changed to "over 75" in the agents table, summary and card. StatPearls (NBK459157)
   reports ACC/AHA 2025 advising half dose at 75 and older.
2. ACC/AHA 2025 targets confirmed (StatPearls NBK459157; 2025 guideline text): FMC to device 90 min or less, 120 min or
   less with transfer; door to needle 30 min. ESC 2023 targets (10 min ECG, 120 min cut-off, 60/90 min to wire, 10 min to
   bolus, ECG at 60-90 min, angiography 2-24 h) confirmed in the ESC 2023 PDF.
3. Tenecteplase weight bands (30 mg under 60 kg, +5 mg per 10 kg, 50 mg at 90 kg or more): standard product dosing,
   unchanged.
4. Ischaemic stroke: 6 months (ESC table, carried from 2017) vs 3 months (ACC/AHA, per StatPearls NBK459157). Kept.
5. Tamil Nadu programme (Alexander T, JAMA Cardiol 2017; PMC5814984): overall reperfusion did NOT rise (88.5% vs
   90.1%); angiography and PCI rose and 1-year mortality fell. "Reperfusion rose" corrected. "ECGs sent by phone and
   tenecteplase" removed: the paper describes ambulance ECG transmission and fibrinolysis without naming the agent.
   CREATE (Xavier, Lancet 2008) wording left qualitative.
6. PM-JAY coverage of PTCA stated generally; not checked against the current package list.
Other fixes: aVR pattern changed to "1 mm or more in six or more leads" (ESC 2023 says 6, not 8); clopidogrel pearl
no longer claims the no-load dose "halves" bleeding.
