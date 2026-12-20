# Media plan: svt-paroxysmal (chapter 249, topic 1 of 1: AVNRT, AVRT and WPW)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed (open licence, CC BY; one reused from af-mechanisms-rhythm), no video. No active lesson: the chapter's
step-by-step management is taught by the lesson in `svt-approach`, and nothing here is a better case walk.

- `h-svp-avnrt`: none. Dual-pathway physiology would suit an own Decode-style schematic (fast and slow pathways, the
  ectopic beat taking the slow road), flagged for the content head; no open-licence picture that teaches it was found
  in the time cap.
- `h-svp-ap`: one picture. `b-svp-wpw-image`, after `b-svp-ap`: a sinus-rhythm ECG with the WPW pattern and an
  enlarged view marking the start of the delta wave. Why: the delta wave is the one sign to recognise on sight.
- `h-svp-preaf`: one picture, reused. `b-svp-preaf-image`, after `b-svp-preaf`: pre-excited AF and the
  post-cardioversion ECG. Same file as `b-afr-wpw-image` in af-mechanisms-rhythm (sha256 7ddde22a...); title and
  credit copied exactly from that block. Panel C (a map) is incidental; the caption says so.
- `h-svp-long`: none. Decisions are text and questions; a picture would be decorative.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| wpw-pattern-delta-wave | https://pmc-oa-opendata.s3.amazonaws.com/PMC13241069.1/icrm-17-6709-g001.jpg | Baseline ECG with a Wolff-Parkinson-White pattern and an enlarged view of the delta wave (Figure 1) | ECG: J Innov Card Rhythm Manag 2026;17(5):6709-18, CC BY 4.0, via PMC | 108d51885bde398dfb061bf004b9801f2ed5f0b558425f3ed86f3a5f52c1cc22 |
| af-pre-excited-ecg (already in the library) | https://pmc-oa-opendata.s3.amazonaws.com/PMC12461249.1/ytaf424f7.jpg | Pre-excited atrial fibrillation and the post-cardioversion ECG with delta waves (Figure 7) | ECG and map: Eur Heart J Case Rep 2025;9(9):ytaf424, CC BY 4.0, via PMC | 7ddde22a513d485e7cfb806099ef5a01715f2bfe621f57e6dad1480664844d42 |

Licence checked on the PMC open-data JSON: `license_code` "CC BY". Size 744 x 919. No names, brands or faces.

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 249 (pages 1894 to 1898, the whole chapter range). Own words; no block-level pages,
  figures or quotations. Guidelines: ESC 2019 SVT; ACC/AHA/HRS 2015 SVT; PACES/HRS 2012 on asymptomatic WPW.
- One topic for a 5-page chapter. The acute narrow-complex algorithm lives in `svt-approach` and is referred to, not
  repeated. AF treatment is referred to `af-mechanisms-rhythm`.
- Tuning: 4 sections, 32 blocks, 8 questions (2 per section), 17 cards (4, 5, 4, 4), no lesson. Warm-up:
  `q-svp-ortho`, `q-svp-preaf`.

## Verify

1. ESC 2019 classes in pre-excited AF: synchronised cardioversion (I) if unstable; ibutilide or procainamide IV
   (IIa?) if stable; IV amiodarone class III. Class for ibutilide/procainamide not stated in the note.
2. Typical AVNRT "about 90%"; orthodromic "90 to 95%" of AVRT; pre-excitation "1 to 3 per 1,000".
3. Heart block risk of slow-pathway ablation "well under 1%".
4. ESC 2019: EP study in asymptomatic pre-excitation for high-risk occupations and competitive athletes (class I),
   and ablation if high-risk features.
5. Flecainide or propafenone for AVRT with pre-excitation when ablation is declined (ESC 2019 IIb).
6. India block: procainamide and ibutilide absent from NLEM 2022 and mostly unavailable; PM-JAY ablation coverage.
7. Atenolol avoided in pregnancy (growth restriction); metoprolol preferred (ESC 2018 pregnancy guideline).

## Review (reviewer agent, 17 Dec 2026)

Confirmed:
1. ESC 2019 pre-excited AF: cardioversion I if unstable; ibutilide or procainamide IIa if stable; IV amiodarone III. Note wording matches; af-mechanisms-rhythm says the same (cites ACC/AHA 2023 for amiodarone): consistent.
2. Typical AVNRT about 90%; orthodromic 90 to 95% of AVRT; pre-excitation 0.1 to 0.3% (1 to 3 per 1,000): correct.
3. Heart block after slow-pathway ablation well under 1%: correct.
4. ESC 2019: EP study for asymptomatic pre-excitation in high-risk occupations and competitive athletes (I); ablation if high-risk features: correct.
5. Flecainide or propafenone for AVRT without structural or ischaemic disease when ablation is declined (IIb): correct, class not stated.
6. NLEM 2022 section 10.2 (adenosine, amiodarone, digoxin, esmolol, lignocaine, verapamil): no procainamide or ibutilide. India block correct.
7. Atenolol avoided in pregnancy; metoprolol preferred (ESC 2018 pregnancy, ESC 2019 SVT): correct.
No content errors found. Pictures checked by eye: WPW figure shows sinus-rhythm pre-excitation (panel A) and a 20 mm/mV, 50 mm/s view with a red line at delta-wave onset (panel B), as the source caption says. Pre-excited AF figure: panel A irregular broad varying complexes, B post-cardioversion, C map; title, credit and dimensions identical to af-mechanisms-rhythm's block.
