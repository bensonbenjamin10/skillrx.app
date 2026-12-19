# Media plan: nste-acs (Harrison's 21e ch. 274, the chapter's only topic)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). This topic has
the chapter's one active lesson (`b-nste-lesson`, closing `h-nste-drugs`): troponin pair, risk tier, drug timing, Heart Team.

- `h-nste-what`: one picture, `b-nste-avr-image` (kind "scan"), after `b-nste-ecg` and before `b-nste-q-avr`. Library id
  `nste-avr-left-main-ecg`, from PMC13657451 Figure 2 (S3 file `medi-105-e51001-g003.webp`, 1600 x 375, licence_code
  "CC BY"), imported and confirmed by the reviewer on 14 Dec 2026; sha256 4ea294cc9e5d0fbb612d859c9cb5f13413ee776f23092b01220e85e56443ec6a.
  Panel A is a 12-lead ECG with sinus tachycardia, ST elevation in aVR and widespread ST depression. Panel B is an
  angiogram with an arrow on a severe left main stenosis. No faces, no brand names; the name field is blank. Credit as
  confirmed: "ECG and angiogram: Medicine (Baltimore) 2026;105(41):e51001, CC BY 4.0, via PMC"; licence recorded
  "cc-by-4.0". Image register row added.
  Rejected: PMC12509948 (408 px, too small); PMC13167442 (a compound figure of a post-CABG patient, ECG unreadable).
- `h-nste-troponin`: none. The 0/1-hour algorithm is a table of numbers, and a drawing would only repeat it.
- `h-nste-risk`: none. GRACE and TIMI are tables of scores, and the active lesson covers the timing tiers.
- `h-nste-drugs`: none. The doses are tables; the lesson walks through the decisions.
- `h-nste-minoca`: none placed. Worth adding later: a cardiac MRI showing the late-enhancement patterns (subendocardial
  vs mid-wall), or an angiogram of SCAD. I ran out of the time cap before searching for these.

## Drafting notes (builder, 14 Dec 2026)

- Source: Harrison's 21e ch. 274, `source.pages` 2046-2052 (the whole chapter). Written in our own words from knowledge of
  the chapter, ESC 2023 ACS and ACC/AHA 2025 ACS. No block page refs.
- No repeats of STEMI content: type 1 and type 2 MI are covered by a pointer to `stemi`, and long-term care (DAPT
  length, statin, ACEi, rehab) by a pointer to the secondary prevention section of `stemi-complications-secondary`.
- Counts: 49 blocks, 5 sections, 11 questions (2/2/3/2/2), 21 cards, warm-up `q-nste-01h` and `q-nste-grace`, 2 India blocks.

## Verify
1. hs-cTnT (Elecsys) 0/1 h cut-offs: under 5 (pain over 3 h) / under 12 with delta under 3 rule out; 52 or more, or a
   delta of 5 or more, rule in. NPV over 99.5%, rule-in PPV about 70%, observe zone about a quarter.
2. "About a third" of NSTE-ACS patients have a normal ECG at presentation.
3. ESC 2023: no routine P2Y12 pre-treatment when angiography is within 24 h (class III); pre-treatment may be considered
   if later than 24 h and bleeding risk is not high (IIb); prasugrel preferred over ticagrelor for NSTE-ACS going to PCI
   (IIa). The ACC/AHA 2025 position on pre-treatment is deliberately not stated.
4. ESC 2023: fondaparinux preferred over enoxaparin when angiography is not early; whether that is class I.
5. ESC 2023 timing tiers and criteria as in `b-nste-timing`. The ACC/AHA 2025 tiers as summarised in `b-nste-selective`.
6. The proportions: about 1 in 10 go to CABG; about 1 in 10 have no significant stenosis; about 1 in 15 need an OAC
   (ESC gives 6-8%); MINOCA is 5 to 10% of MI.
7. Triple therapy for up to 1 week, then OAC plus clopidogrel to 12 months (ESC 2023 default).
8. Enoxaparin once daily at CrCl 15 to 30; fondaparinux avoided under eGFR 20.
9. TIMI 14-day event rates are not stated in the note (left out on purpose).
10. India: CREATE NSTEMI/UA share about 40% (Xavier, Lancet 2008). The Kerala ACS Registry has NSTEMI plus UA as the
    majority, and the shortfall in evidence-based drugs and angiography is written qualitatively. ACS QUIK (Huffman,
    JAMA 2018): process measures improved, with no significant fall in 30-day MACE after adjustment. PM-JAY coverage of
    angiography and PTCA is stated in general terms.
11. SCAD: conservative care when stable with good flow; whether fibrinolysis is contraindicated.
12. Nitrates after a PDE5 inhibitor: sildenafil within 24 h, tadalafil within 48 h.

### Reviewer check (14 Dec 2026, against ESC 2023 ACS and ACC/AHA 2025 ACS)
- Confirmed: 1 (ESC 0/1 h hs-cTnT 5/12/3 and 52/5; NPV over 99.5%), 2 (ESC: ECG normal in over a third), 3 (pre-treatment
  class III before angiography within 24 h, IIb if later and not HBR; prasugrel over ticagrelor IIa; ACC/AHA 2025 names
  ticagrelor or prasugrel over clopidogrel, class 1, with no preference between them), 5 (ESC tiers; early invasive within
  24 h is IIa in 2023, angiography during the admission for all; ACC/AHA 2025 tiers as written), 7 (ESC triple therapy up to
  1 week; ACC/AHA 2025 stops aspirin at 1 to 4 weeks), 8, 10 (CREATE about 39% NSTEMI/UA; Kerala registry majority
  NSTEMI/UA; ACS QUIK null on 30-day MACE), 11 (fibrinolysis avoided in SCAD), 12. Sources: ESC 2023 ACS guideline (Eur Heart J
  2023;44:3720); 2025 ACC/AHA ACS guideline (Circulation/JACC 2025) and its "at a glance" summary; MDedge ESC 2023 summary.
- Fixed: complete revascularisation in NSTE-ACS is "should be considered, preferably at the index procedure" (ESC 2023 IIa),
  not "before discharge"; MINOCA prognosis softened (better than MI with obstructive disease, not similar, but not benign);
  CABG share now "up to 1 in 10" (ESC gives about 5 to 10%); the early-invasive row now states class IIa.
- Still uncertain: 4 (class of fondaparinux over enoxaparin in ESC 2023; the note states "preferred" without a class);
  6 (proportions are approximate and written as such).
- No contradiction found with `stemi` or `stemi-complications-secondary` (oxygen, nitrates after PDE5 inhibitors, prasugrel
  limits, ECG within 10 minutes, complete revascularisation staged within 45 days in STEMI).
