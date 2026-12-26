# Media plan: fluids, electrolytes, malnutrition and feeding (ch. 25, order 1)

- `h-sn-maint`: none. Volumes and bag contents compare best in tables.
- `h-sn-gi`: image `b-sn-hyperk-img`, after `b-sn-k`: ECG of hyperkalaemia (reused). A drawing of the gut as glands in series is wanted.
- `h-sn-screen`: none. Scores are tables.
- `h-sn-feed`: images `b-sn-ng-bronchus-img` and `b-sn-ng-stomach-img`, after `b-sn-ngsteps`: nasogastric tube in the right bronchus and in the stomach (reused).
- `h-sn-refeed`: none. A mechanism and a checklist.

No active lesson: the algorithm and questions cover the decisions.

## Coverage map
- Maintenance, bag composition, resuscitation bolus, post-operative hyponatraemia: `h-sn-maint`
- Electrolytes of GI losses, gastric outlet obstruction, potassium, high-output stoma, fistula (SNAP), short bowel: `h-sn-gi`
- Screening tools, albumin, pre-operative feeding, fasting and early feeding: `h-sn-screen`
- Targets, enteral and parenteral routes, tubes, monitoring, complications: `h-sn-feed`
- Refeeding risk, prevention, treatment: `h-sn-refeed`
- Left out: metabolic response to injury and shock (chapters 1 and 2), short bowel lengthening surgery and transplant, nutrition in liver and kidney failure, acid-base in full.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| lytes-hyperkalaemia-peaked-t-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC13708270.1/cureus-0018-00000116978-i01.webp | Hyperkalaemia ECG with bradycardia and peaked T waves (Figure 1) | ECG: Cureus 2026;18(9):e116978, CC BY 4.0, via PMC | 172f065e0cda93a925462eafbc70645e1bf6ba1ef166e9b500be4648bad92172 |
| ng-tube-right-bronchus-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13629512.1/cureus-0018-00000115588-i03.webp | Chest X-ray of an enteric feeding tube misplaced into the right main bronchus (Figure 3) | Radiograph: Cureus 2026;18(9):e115588, CC BY 4.0, via PMC | 00f25ae1bbd7bdcac0bfb05e90f76edb8c6ca7789fae535444fb686c37cdbcc0 |
| ng-tube-gastric-position-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13629512.1/cureus-0018-00000115588-i01.webp | Chest and abdominal X-ray of an enteric feeding tube correctly placed in the stomach (Figure 1) | Radiograph: Cureus 2026;18(9):e115588, CC BY 4.0, via PMC | 36e5e43db3ac45cec571224612429bb7f80383217004870ab9c8e3ee853af12c |

## Drawings wanted

- The gut as glands in series, after `b-sn-glands`. Labels: stomach (acid, chloride, potassium), bile, pancreas (bicarbonate), small bowel (sodium), colon (potassium); arrows to "alkalosis" above the pylorus and "acidosis" below it.
- Head and chest from the side with a nasogastric tube passing, after `b-sn-ngsteps`. Labels: nose, ear lobe, lower end of sternum, floor of nose, larynx, oesophagus, stomach.

## Verify
Checked by the builder (25 Dec 2026):
- NICE CG174 page opened: 25 to 30 mL/kg, 1 mmol/kg, 50 to 100 g glucose, 500 mL in under 15 minutes with sodium 130 to 154, over 2.5 L a day raises hyponatraemia risk, do not add potassium to bags.
- NICE CG32 page opened: risk box, 10 and 5 kcal/kg, 4 to 7 days, thiamine 200 to 300 mg for 10 days, K, phosphate and Mg doses, no need to correct levels first.
- ESPEN surgery 2025 PDF opened: severe risk criteria, 10 to 14 days (was 7 to 14), fluids 2 h and solids 6 h, tube feeding within 24 h, under 50% for 7 days, supplementary parenteral nutrition after 3 to 4 days under half, over 4 weeks for PEG, immunonutrition 5 to 7 days.
- ASPEN severity bands and 10 to 20 kcal/kg: PMC13879035, PMC13780187.

Reviewer (25 Dec 2026), note read whole:
1. Loss table: confirmed against the NICE CG174 "Diagram of ongoing losses" PDF (image opened). Jejunal and settled ileostomy rows added from it.
2. Potassium: 10 to 20 mmol an hour and 40 mmol/L at most by peripheral line confirmed (PMC13608559, PMC10999775; 10 mmol an hour peripheral, PMC5736091). 20 mmol an hour as the upper limit, with monitoring: PMC10999775.
3. Calcium gluconate 10% 30 mL confirmed (PMC9356601, PMC10999775). Threshold corrected: 6.5 or more is severe (PMC9356601). Hourly glucose checks after insulin: UNCHECKED (standard teaching).
4. Hyponatraemia: 100 mL over 10 minutes up to 3 times, or 150 mL over 20 minutes, confirmed (PMC9666265); no more than 10 mmol/L in 24 hours (PMC9028077).
5. High-output stoma: hypotonic drinks 500 to 1,000 mL (PMC12912077), urine sodium under 20 (PMC13666838): confirmed.
6. MUST (PMC10836866, PMC11879323), NRS-2002 score 3 and age 70 (PMC10836866), pH 5.5 (PMC11808467), acid blockers raise it (PMC11253741): confirmed. GLIM: one phenotypic plus one aetiologic criterion, UNCHECKED (recalled).
7. Peripheral limit 900 mOsm/L confirmed (PMC13614173). Glucose and lipid ceilings corrected to 5 mg/kg a minute and 1.5 g/kg (PMC13092034, critically ill adults); 3 to 6 g/kg glucose in practice (PMC11597339).
8. ASPEN: thiamine 100 mg confirmed (PMC12157793). Cutting calories by about half: UNCHECKED.
9. PEG: corrected from 2 to 4 weeks (PMC8802737, PMC8411191, PMC13749253). Fistula surgery corrected to about 6 months or more (PMC13766643, PMC13005680).
10. WHO solution sodium 75 confirmed (PMC13363002). 15% potassium chloride 10 mL is 20 mmol: confirmed by calculation (1.5 g at 74.5 g/mol).
11. Added: short bowel (100 cm with a jejunostomy, 50 to 60 cm with colon: PMC13634944, PMC10820062). Its B12, bile salt, stone and 1 to 2 year adaptation lines: UNCHECKED (standard teaching).
12. India block opening line: general teaching, no source.

- Fact check 25 Dec 2026: confirmed Hourly glucose checks after insulin for high potassium (UK Kidney Association algorithm (from 30 minutes, then to 6 hours and beyond), https://www.ukkidney.org/sites/default/files/APPENDIX%206%20-%20HYPERKALAEMIA%20ALGORITHM%20-%20HOSPITAL%20-%20REVISED%20-%20JULY%202022%20-%20V2.pdf; PMC8802856); Cut calories by about half in refeeding (ASPEN 2020 wording as reproduced at https://wikem.org/wiki/Refeeding_syndrome; the paper was not opened).
- Book check 26 Dec 2026 (Bailey & Love 28e ch 25, pp 329-341): confirmed 30 mL/kg water, Hartmann's and saline contents, MUST, refeeding risk list, 10 kcal/kg start and 4 to 7 days, 90 mmol/L sodium drinks, 1 L limit on hypotonic fluid, 100 cm of bowel, bile salt diarrhoea and 1 to 2 year adaptation; corrected nothing; added extra losses, cholestyramine after ileal resection (the warning above 100 cm is general teaching, not from the chapter), RIG, tube flushing and no guidewire, line tip, femoral vein, PICC and tunnelled line, stop using a suspect line; book differs on energy (20 to 30 kcal/kg), calories per gram of nitrogen (150 to 250), safe pH (below 5) and peripheral feeding (under 14 days). Still open: GLIM, and B12, gallstones and oxalate stones after ileal loss (not in this chapter). Review: non-protein kcal per gram of nitrogen now 150 to 200 when stable, near 100 in critical illness (PMC9012504; book p 338 gives 150 to 250).

- Deepened 26 Dec 2026: introduction, bedside assessment of volume, a worked maintenance order, passing a nasogastric tube, arm muscle measurement, spelt-out terms, three pictures; long paragraphs split (`b-sn-pyloric-rx`, `b-sn-ileum`, `b-sn-pn-run`). No old dose, cut-off or answer key changed. New facts and sources: NICE CG174 signs for resuscitation, systolic below 100, pulse above 90, refill over 2 s, breathing above 20, NEWS 5 or more, leg raise (PMC13581999); nose to ear lobe to xiphoid is often too short (PMC10439641); film criteria for a tube in the stomach (PMC8363543, PMC9907377); arm muscle circumference is arm circumference in cm minus 0.314 times triceps skinfold in mm (PMC13769331 gives the formula). The worked order is arithmetic from the note's own bag table: 77 mmol sodium, 60 mmol potassium, 50 g glucose, 1.5 L, 40 mmol/L of potassium. General teaching, no source opened: chin to chest and swallowing, leaving the wire in, no blind passage after skull base fracture or across a fresh join.
