# Media plan: The pregnant patient (Morgan & Mikhail 7e, chapter 41, with 40)

- `h-ob-phys`: uterus on the great vessels, flat and tilted (`b-ob-tiltpic`).
- `h-ob-ga`: none. The failed airway is an algorithm.
- `h-ob-bleed`: ultrasound of placenta accreta (`b-ob-accpic`).
- `h-ob-pre`: moving the uterus by hand (`b-ob-ludpic`).
- `h-ob-surg`: none.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| aortocaval-tilt-cross-section-diagram | https://pmc-oa-opendata.s3.amazonaws.com/PMC8996426.1/12871_2022_1640_Fig1_HTML.jpg | Diagram: uterus on the great vessels, flat and with 15 degrees of left tilt | Diagram: BMC Anesthesiol 2022;22:103, CC BY 4.0, via PMC | 901d3d5e77a8a1837fd25267d4db50e6b617276d779a6f0e85dbaf60c36450f1 |
| placenta-accreta-lacunae-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC13359870.1/diagnostics-16-01960-g001.jpg | Ultrasound: placenta accreta spectrum with lacunae and lost clear zone | Scan: Diagnostics (Basel) 2026;16(13):1960, CC BY 4.0, via PMC | 60d562e556f6d63d1f88757ee8c895a56bdb7791800ca3f111df03849e12059b |
| manual-uterine-displacement-drawing | https://pmc-oa-opendata.s3.amazonaws.com/PMC13690382.1/1806-9339-rbgo-48-e-FPS11-gf01.webp | Drawing: manual displacement of the uterus to the left | Drawing: Felipe Lage Starling, in Rev Bras Ginecol Obstet 2026;48:e-FPS11, via PMC | bf01ad35f1e8ae8228c4c7b1d7fee096ec5cb809f9c0ae1cfc6d86720960b32e |

## Coverage map

- Changes of pregnancy, drugs across the placenta, aortocaval compression -> `h-ob-phys`
- General anaesthesia, awareness, failed intubation, uterine relaxation -> `h-ob-ga`
- Haemorrhage, uterotonics, accreta -> `h-ob-bleed`
- Pre-eclampsia, heart disease, amniotic fluid embolism, cardiac arrest -> `h-ob-pre`
- Surgery during pregnancy, reversal, NSAID -> `h-ob-surg`
- Labour analgesia, spinal and its low pressure -> content/obstetrics/obanaes-labour-analgesia-anaesthesia.json
- Active lesson -> left out: the algorithm carries the decision
- Added: why the body changes, aortocaval compression explained, categories of urgency, two-minute preparation, first ten minutes of a haemorrhage, how the uterus stops bleeding, what pre-eclampsia is, HELLP, magnesium toxicity in order (table and question) -> all sections

## Verify

- Review, 26 Dec 2026 (second agent, not the writer).
- Confirmed: no version of the OAA and DAS obstetric guideline later than 2015 was found (PMC4606761); AIDAA obstetric 2025 is newer (PMC12643153: two tries plus one, two tries with a mask, cricoid "may be considered", baby out on arrest). DAS 2025 covers adults in general.
- Confirmed: SRS ratio 87 in 2022 to 2024 (as in the obstetrics mortality note); amniotic fluid embolism criteria (PMC13057527); accreta 3, 11, 40, 61% for none, one, two, three earlier caesareans (PMC13537079); remifentanil 1 microgram/kg (PMC11083801); SOAP 2019 on sugammadex (PMC13620224, PMC12439509); consensus on uterotonics 2019 (PMID 31347151, abstract: small first dose, then infusion); 3 units or less at caesarean (PMC8126197); carbetocin 100 micrograms (PMC9313855).
- Taken from the reviewed obstetrics notes, not checked again: haemorrhage triggers and treatment doses, labetalol, hydralazine and nifedipine steps, magnesium, fibrinogen, plasma volume, accreta timing.
- Confirmed: nitroglycerine 100 to 200 micrograms relaxes the uterus, with mixed results for a retained placenta (PMC7004715).
- Corrected: accreta percentages were one caesarean out (3% was given for one earlier caesarean); mortality ratio 88 to 87 (newest bulletin); heart output 30 to 50%; magnesium load 5 to 15 minutes; oxytocin dose split into prevention and treatment; volatile after birth now names the total over 0.7 MAC, as in the awareness note; NSAID wording as in the painkiller note.
- Sources read on 26 Dec 2026 for facts that were open:
  - Confirmed: Ergometrine 0.5 mg IM. NHS Scotland ergometrine monograph (rightdecisions.scot.nhs.uk): 500 micrograms IM; WFSA Update 25: 500 micrograms slow IV or IM. RCOG 2016 itself could not be opened.
  - Confirmed: Oxytocin 5 units slowly. PMC9125414 (Br J Anaesth 2022), table 1: 5 IU IV slowly after vaginal birth; WFSA Update 25.
  - Confirmed: Birth within 3 minutes of the cut into the uterus. Datta 1981 (PMID 7266952, abstract): over 3 min, more acidosis and lower Apgar scores.
  - Confirmed: Ionised calcium limit (the note says 1.1 mmol/L). PMC5161642, table 2: Australia and New Zealand over 1.1 mmol/L (the table says calcium, not ionised).
  - Confirmed: UK limit of 28 weeks for NSAIDs. MHRA Drug Safety Update, June 2023: contraindicated after 28 weeks.
- Second check, 26 Dec 2026: Magnesium and relaxants: "halve the repeat dose" changed to a smaller repeat dose with a monitor, to match the relaxant note. No source gives half (PMID 7734259; PMC9995428).
- Deepened for beginners, 26 Dec 2026 (new facts):
  - Confirmed: magnesium 4 to 7 mEq/L in treatment, knee jerks lost at 8 to 10 (PMC3570392, PMC9962022); converted to mmol/L by halving. Breathing level corrected below. Urine under 25 mL/h: as in the obstetrics eclampsia note.
  - Confirmed: category 1 is an immediate threat to the life of woman or fetus (PMC13860154, PMC13803185). Confirmed: aim for birth within 30 minutes in most category 1 cases (PMC13860154, quoting current guidance).
  - Confirmed: uterus moved by hand 3 to 4 cm from the midline, table not tilted during CPR (PMC13155802).
  - The tilt study found no change in cardiac output after a spinal with or without tilt in healthy women (PMC8996426); the value of 15 degrees is also questioned in PMC12548758. The caption says so.
  - Standard physiology, no source opened: uterus takes about a tenth of the heart output; uterine flow follows maternal pressure.
  - The displacement drawing is "used with permission" and carries the illustrator's copyright line inside a CC BY paper, so LEGAL-PENDING. The full note covers two book chapters (40 and 41), hence its length.
- Beginner review, 26 Dec 2026 (second agent, not the writer). Every picture downloaded, hash and size matched, licence code read, looked at:
  - Corrected (safety): magnesium table put weak breathing at 13 mEq/L. Sources put the danger from 10 mEq/L, 5 mmol/L (PMC13885215, PMC13009017, PMC10141482, PMC8451518) and loss of knee jerks from 7 to 10 (PMC10141482, PMC11432638). Table now uses the lower, safer levels.
  - Added: what to do for a fit; 4 g as already in the note, 2 g more as in the obstetrics eclampsia note.
  - Shortened: repeats between text, tables and captions. The three pictures are right; alt of the ultrasound now names A (vaginal) and B (abdominal).
  - Standard teaching, no source opened: antacid first, drape before induction, bladder emptied in haemorrhage.
