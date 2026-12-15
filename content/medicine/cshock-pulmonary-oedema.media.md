# Media plan: cshock-pulmonary-oedema (topic 2 of 2, Harrison's 21e ch. 305: pulmonary oedema)

One line per level-1 section: what media it has, or none and why. 2 pictures placed. No active lesson (the chapter's
one lesson is in cshock-scai).

- `h-cpo-mech`: one picture. `b-cpo-cxr-image` after `b-cpo-clinical`: a real portable chest film with bat-wing
  perihilar alveolar oedema (arrows). Why: the film pattern is a visual skill and exams show it.
- `h-cpo-tell`: one picture. `b-cpo-lus-image` after `b-cpo-lus`: confluent B-lines (panel A). Panel B
  (consolidation) is incidental; the caption says so. Why: B-lines are recognised by sight, not by description.
- `h-cpo-acute`: none. A sequence of bedside steps; a list carries it, and hfm-acute holds the full algorithm.
- `h-cpo-noncardiac`: none. Two tables carry the causes and TRALI vs TACO; no open-licence HAPE film found worth adding.

Cross-references: ARDS management left to the respiratory failure chapters; acute HF diuretic dosing in hfm-acute;
shock in cshock-scai.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| pulmonary-oedema-batwing-cxr | https://pmc-oa-opendata.s3.amazonaws.com/PMC12962037.1/cureus-0018-00000102890-i01.jpg | Portable chest radiograph of acute pulmonary oedema in a bat-wing pattern (Figure 1) | Radiograph: Cureus 2026;18(2):e102890, CC BY 4.0, via PMC | e4dc41589831da8e46308ffbbd9d8959bb1ff485a2b280bdf8e6100a9732b150 |
| lung-us-b-lines-consolidation | https://pmc-oa-opendata.s3.amazonaws.com/PMC11941729.1/diagnostics-15-00755-g002.jpg | Lung ultrasound: confluent B-lines of pulmonary oedema and a consolidated lung (Figure 2) | Ultrasound: Diagnostics (Basel) 2025;15(6):755, CC BY 4.0, via PMC | 61adf989023975bfff62a26c9a11d3f670b160b2c418834ef802be937c6102f2 |

Both licences checked in the PMC open-data JSON (`license_code` "CC BY"). Neither shows a face or a brand. The film is
from a case of metformin-associated lactic acidosis with pulmonary oedema; the caption does not claim a cause.

## Verify

1. Alveolar flooding at a wedge of about 18 to 25 mmHg in acute failure.
2. Oedema fluid to plasma protein ratio cut-off "about 0.65".
3. B-lines: 3 or more per intercostal space, bilateral, as the interstitial syndrome rule (international LUS
   consensus 2012).
4. ARDS: Berlin 2012 grading and the 2023 global definition (no wedge needed); PEEP 5 or more.
5. Nitrate if SBP above 110 mmHg; furosemide 20 to 40 mg IV if new (ESC 2021).
6. MIMO trial (Domínguez-Rodríguez, Eur Heart J 2019): more serious adverse events with morphine than midazolam.
7. HAPE: descend 300 to 1,000 m; oxygen to SpO2 above 90%; nifedipine; tadalafil or sildenafil prevention (WMS 2019).
8. Scorpion: Bawaskar BMJ 2011 (antivenom plus prazosin faster recovery than prazosin alone); states listed for
   *Mesobuthus tamulus*; atropine to be avoided.
9. TRALI within 6 hours; TACO features as in the table (ISBT 2018 criteria).
10. Leh altitude about 3,500 m.

### Reviewer check (15 Dec 2026)

Confirmed: ESC 2021/2023 HF (oxygen below SpO2 90%, nitrate if SBP above 110, furosemide 20 to 40 mg if naive, no
routine morphine; matches hfm-acute); Berlin 2012 grading and 2023 global ARDS definition; LUS consensus 2012
(Volpicelli); WMS 2019 HAPE (descent, oxygen to SpO2 90%+, nifedipine; tadalafil/sildenafil prevention); TRALI 2019
redefinition (Vlaar, Transfusion 2019: onset within 6 h) and ISBT 2018 TACO criteria; Bawaskar BMJ 2011 (Mahad,
Maharashtra: antivenom plus prazosin faster recovery than prazosin alone; atropine avoided); Leh about 3,500 m.
Fixed: MIMO is Eur J Heart Fail 2019 (not Eur Heart J; not cited in the JSON). Protein ratio for permeability oedema
now "usually above 0.7" (Ware and Matthay use below 0.65 vs above 0.7 to 0.75). TACO fever "less common, but can occur"
(ISBT 2018). TRALI mechanism now "mostly" antibody-mediated (non-antibody TRALI exists).
Still uncertain: exact permeability cut-off (0.7 vs 0.75).
