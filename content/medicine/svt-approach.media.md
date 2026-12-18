# Media plan: svt-approach (chapter 246, topic 1 of 1: narrow-complex tachycardia, read it then stop it)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed (open licence, CC BY), no video. This topic holds the chapter's one active lesson (`b-sva-lesson`, a racing
heart in casualty: stable or not, modified Valsalva, giving adenosine, reading the strip that unmasks flutter),
closing the acute section.

- `h-sva-what`: none. Mechanisms and the "is the AV node in the circuit" table read well as text; a circuit drawing
  would repeat the table.
- `h-sva-ecg`: one picture. `b-sva-avnrt-image`, after `b-sva-rp-table`: a 12-lead ECG of typical AVNRT, a regular
  narrow-complex tachycardia with no separate P wave, plus the same at 50 mm/s. Why: "no visible P, look at the end
  of the QRS" is a visual skill. The pseudo r' is not clearly visible at this resolution, so the caption does not
  claim it.
- `h-sva-acute`: the active lesson. No picture: the algorithm block carries the sequence; a REVERT photo would show a
  person (faces), and none without one was found.
- `h-sva-other`: none. Sinus, focal atrial tachycardia and flutter are covered by text; flutter has pictures in other
  notes.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| svt-avnrt-12lead | https://pmc-oa-opendata.s3.amazonaws.com/PMC13852852.1/CCR3-14-e74111-g003.webp | 12-lead ECGs of typical atrioventricular nodal re-entrant tachycardia at 25 and 50 mm/s (Figure 1) | ECG: Clin Case Rep 2026;14(12):e74111, CC BY 4.0, via PMC | 2f3201b7bccdc88ab73b3284727d9f4a348727c0139b95cec71024e650881522 |

Licence checked on the PMC open-data JSON: `license_code` "CC BY". Size 1064 x 926. No names, brands or faces.

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 246 (pages 1888 to 1890, the whole chapter range). Own words; no block-level pages,
  figures or quotations. Guidelines: ESC 2019 SVT; ACC/AHA/HRS 2015 SVT; REVERT (Lancet 2015).
- One topic for a 3-page chapter. Re-entry mechanisms in depth, WPW and pre-excited AF are left to `svt-paroxysmal`
  (chapter 249); AF itself to `af-mechanisms-rhythm`.
- Tuning: 4 sections, 34 blocks, 8 questions (2, 2, 3, 1), 18 cards (4, 4, 5, 5), one lesson of 4 steps, 6 minutes.
  Warm-up: `q-sva-rp`, `q-sva-revert`.

## Verify

1. REVERT figures: 43% vs 17% sinus rhythm at 1 minute; 40 mmHg for 15 s semi-recumbent, then supine with legs at 45
   degrees for 15 s.
2. ESC 2019 adenosine range "6 to 18 mg" and the 3 mg reduced dose list (central line, dipyridamole, heart
   transplant); carbamazepine left out.
3. ESC 2019 class IIa for ivabradine in inappropriate sinus tachycardia.
4. Verapamil 5 mg over 2 minutes as the IV dose (ESC gives 0.075 to 0.15 mg/kg).
5. India block: adenosine and verapamil injections both on NLEM 2022; PM-JAY packages covering EP study and RF
   ablation. Wording kept general.
6. CTI ablation success "over 90%"; SVT ablation "over 95%".
7. Carotid massage exclusion "recent TIA or stroke" left without a month count.

## Review (reviewer agent, 17 Dec 2026)

Confirmed:
1. REVERT (Appelboam, Lancet 2015): 43% vs 17%; 40 mmHg for 15 s semi-recumbent then supine, legs 45 degrees. Correct.
2. Adenosine 6, 12, then 18 mg (ESC 2019; RC UK 2025 tachyarrhythmia algorithm also gives 6/12/18 mg). 3 mg with central line, dipyridamole, transplant: correct.
3. Ivabradine IIa for IST (ESC 2019): correct.
4. Verapamil 5 mg over 2 min sits inside ESC 0.075 to 0.15 mg/kg and ACC/AHA 5 to 10 mg.
5. NLEM 2022 section 10.2 lists adenosine injection 3 mg/mL and verapamil injection 2.5 mg/mL (checked on the NLEM 2022 PDF). PM-JAY wording general: kept.
6. CTI ablation over 90%: kept. SVT ablation changed "over 95%" to "about 95%" (AVRT success is a little lower than AVNRT); card changed to match.
7. Carotid massage exclusion left without a month count: fine.
Fixed: q-sva-revert option D explanation called the REVERT comparator a "standard supine Valsalva"; REVERT's standard arm was semi-recumbent. Reworded.
Picture checked by eye: panel A regular narrow tachycardia, no clear separate P; panel B same patient at 50 mm/s (source caption confirms 25 and 50 mm/s, typical AVNRT). Caption accurate.
Consistent with svt-paroxysmal (ablation about 95%, adenosine in pregnancy) and af-mechanisms-rhythm (flutter anticoagulation as for AF).
