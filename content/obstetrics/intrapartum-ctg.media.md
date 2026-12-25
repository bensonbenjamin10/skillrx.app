# Media plan: fetal monitoring in labour

- `h-ct-why`: none, a table of trial results and text.
- `h-ct-read`: picture `b-ct-img-late` (marked variability, late decelerations, lost baseline in one labour).
- `h-ct-class`: none, tables compare the systems.
- `h-ct-act`: active lesson `b-ct-lesson` (sort, class, act, decide on one evolving trace), the chapter's only one, and an algorithm.
- `h-ct-after`: none, two short text blocks.

## Coverage map

- Auscultation, electronic monitoring and trial evidence -> `h-ct-why`
- Baseline, variability, accelerations, decelerations, sinusoidal, maternal heart rate artefact -> `h-ct-read`
- Three-tier system, FIGO and NICE classes, category II -> `h-ct-class`
- Intrauterine resuscitation, scalp stimulation and sampling, prolonged fall, timing of birth -> `h-ct-act`
- Cord gases, monitoring with few staff -> `h-ct-after`
- Tachysystole and oxytocin -> also in Abnormal labour: dystocia, malposition, obstruction and rupture
- Left out: antepartum testing (chapter 20); ST analysis and fetal pulse oximetry (ACOG 2025 advises against routine use); newborn resuscitation and cooling (chapters 32, 33); scalp electrode contraindications.

## Verify

- Fact check 25 Dec 2026: confirmed contraindications to scalp sampling (bradycardia over 3 minutes, under 34 weeks, face, HIV, hepatitis, herpes, bleeding disorder) and lactate 4.1, 4.2 to 4.8, 4.9 mmol/L (Milton Keynes NHS guideline, mkuh.nhs.uk; NHS Greater Glasgow fetal blood sampling guideline 627, rightdecisions.scot.nhs.uk).
- Read at source on 25 Dec 2026: ACOG CPG 10, October 2025 (categories, definitions, oxygen, amnioinfusion, scalp stimulation, Cochrane figures); NICE NG229 current text, amended to 2026 (features, classes, 3 and 9 minutes, terbutaline 0.25 mg, no oxygen or amnioinfusion, auscultation); FIGO 2015 CTG table.
- From memory: scalp pH 7.25, 7.21 to 7.24, 7.20; caesarean category timings (NICE NG192); FIGO auscultation every 15 minutes; MoHFW 2010 fetal heart every 30 minutes.
- From memory: cord pH under 7.0 with base deficit 12 mmol/L or more; cooling within 6 hours.
- From memory: remove a vaginal prostaglandin insert for tachysystole.
- `b-ct-img-late` has no contraction labels to prove each late fall; the caption follows the article's own legend (cord artery pH 6.95).

### Independent review, 25 Dec 2026

Page fetching was refused throughout (shared budget used up) and search returned titles only, so nothing below was re-read at source by the reviewer. "Agrees" means it matches the reviewer's own knowledge.

- Added: variable decelerations with concerning features for under 30 minutes as amber (follows from the red rule).
- Agrees: scalp pH 7.25, 7.21 to 7.24, 7.20. Added from memory, UNCHECKED: lactate 4.1, 4.2 to 4.8, 4.9 mmol/L (older NICE figures, meter-dependent), repeat at 30 minutes, contraindications to sampling, sinusoidal height 5 to 15 beats and thumb-sucking look-alike.
- Agrees: category 1 and 2 caesarean timings, cord pH under 7.0 with base deficit 12, cooling within 6 hours, removal of the prostaglandin insert, FIGO every 15 minutes, NICHD categories.
- Removed: the sinusoidal picture (ctg-sinusoidal-fmh). It shows handwritten initials and a trade name (Dawes-Redman), and its waves run at about 2 a minute, not the 3 to 5 the note teaches. Its register row is removed too.
- Picture `b-ct-img-late`: file opened, sha256 and caption match, no names. Licence as the register states, article page not opened; cord pH 6.95 UNCHECKED.

### Source pass, 25 Dec 2026 (third agent)

Open-access full texts on Europe PMC, NICE pages and the MoHFW 2010 guide on their own sites. Reviews quoting a guideline are secondary sources. This section replaces the UNCHECKED and REMOVED lines above it.

- Confirmed at source: NICE NG229 1.4.24 makes late decelerations red with no minimum duration (amended 2025). The table was right; `q-ct-class` now says so.
- Corrected at source: the amber row gains variability over 25 for up to 10 minutes and non-repetitive variable decelerations with concerning features for over 30 minutes.
- Confirmed at source: red features, 5 contractions, auscultation every 15 minutes, no recommendation on fetal blood sampling (NG229); category 1 within 30 and category 2 within 75 minutes (NG192); fetal heart every half hour (MoHFW 2010).
- Confirmed: scalp pH 7.25, 7.21 to 7.24, 7.20 and lactate 4.1, 4.2 to 4.8, 4.9 mmol/L (PMC9563206, PMC6111374); repeat within 30 minutes (PMC9563206); sinusoidal 5 to 15 beats, 3 to 5 a minute, over 30 minutes (PMC9940944); cord pH under 7.0 or base deficit 12, cooling within 6 hours (PMC13409114, PMC10073446).
- UNCHECKED: contraindications to scalp sampling; ACOG CPG 10 (2025) wording (builder's reading only); cord pH 6.95 in the picture.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| ctg-late-variability-loss | https://pmc-oa-opendata.s3.amazonaws.com/PMC9796294.1/BJO-129-2070-g001.jpg | Intrapartum CTG with increased variability, late decelerations and unstable baseline (Figure 1) | CTG: BJOG 2022;129(12):2070-2081, CC BY 4.0, via PMC | f73b60f1cfdfc1f3da1e2c3d4af6dd9f355616d50debbca5649eb705b8a91916 |
