# Media plan: brady-sinus-node (chapter 244, one topic: sinus node dysfunction)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture placed
(open licence, CC BY), no video. No active lesson: the chapter is mostly recognition and a pacing decision, which the
questions test; the acute bradycardia walk-through lives in `brady-av-block` (chapter 245's lesson).

- `h-sna-what`: none. Causes are a table; a node anatomy schematic would be nice to have but no open picture that
  teaches better was found in the time cap.
- `h-sna-ecg`: one picture. `b-sna-tb-image`, after `b-sna-tachybrady`: a lead II strip with a slow junctional
  rhythm turning into an irregular multifocal atrial tachycardia. Why: tachy-brady is defined by the two rates on one
  trace. A strip of sinus pause or exit block would also teach; none of usable size was found.
- `h-sna-eval`: none. Monitoring choice is a list; a picture of a loop recorder would be decorative.
- `h-sna-treat`: none. Pacing decisions are a table; device pictures would be decorative.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| sss-tachy-brady-strip | https://pmc-oa-opendata.s3.amazonaws.com/PMC13064509.1/ytag197f1.jpg | Lead II rhythm strip: slow junctional rhythm with multifocal atrial tachycardia (Figure 1) | ECG: Eur Heart J Case Rep 2026;10(4):ytag197, CC BY 4.0, via PMC | b48fb23d7fc4f7b317e03f9d018d8ca2b53b8bb7c9130b57c021594085923ced |

Licence checked on the PMC open-data JSON: `license_code` "CC BY". Size 741 x 178 (a long thin strip; long side over
640). A faint watermark-like mark sits under the strip label; no names, brands or faces.

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 244 (pages 1873 to 1879, the whole chapter range). Own words. One topic, as the
  chapter is 7 pages and the brief gives each chapter its own topics (`topic.chapter` is one number).
- Cross-references: AF rate and rhythm in `af-mechanisms-rhythm` (named in `b-sna-tachybrady`); the acute algorithm
  in `brady-av-block`; organophosphates in the pesticide note.
- Tuning: 4 sections, 30 blocks, 6 questions (1, 2, 1, 2), 17 cards. Warm-up: `q-sna-exit`, `q-sna-pace`.

## Verify

1. SA nodal artery from the RCA in "a little over half" (often quoted 55 to 60%).
2. Chronotropic incompetence threshold "below about 80% of age-predicted maximum" (ACC/AHA/HRS 2018 wording).
3. ACC/AHA/HRS 2018 class 1 indications as written; class 3 for asymptomatic SND.
4. ESC 2021 IIa: pacing for recurrent syncope with documented asymptomatic pauses over 6 seconds; tachy-brady AF
   ablation as an alternative (IIa); cardioinhibitory carotid sinus syndrome pacing (IIa, over 40 years).
5. Atropine 1 mg every 3 to 5 min to 3 mg (AHA 2020; check the 2025 AHA update keeps it) and ERC 0.5 mg.
6. DANPACE (Nielsen JC, Eur Heart J 2011): AAIR vs DDDR, more AV block and reoperation with AAIR, no mortality gain.
7. Carotid sinus massage positive: pause 3 s or more and/or SBP fall 50 mmHg or more (ESC 2018 syncope).
8. India block: OP atropine end-points (Eddleston, Lancet 2008: HR over 80, SBP over 80 mmHg, clear chest, dry axillae,
   no miosis as target). Rajapakse S, Clin Toxicol 2009;47:206-12: confirm the citation details.
