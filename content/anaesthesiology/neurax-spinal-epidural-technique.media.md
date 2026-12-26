# Media plan: Spinal, epidural and caudal block: anatomy, technique, drugs and effects (Morgan & Mikhail 7e, chapter 45, note 1)

- `h-nx-anat`: `b-nx-img-layers` (needle path), `b-nx-img-uslong` and `b-nx-img-ustrans` (lumbar ultrasound), `b-nx-img-derm` (dermatomes).
- `h-nx-spinal`: drawings wanted (position; hitting bone).
- `h-nx-dosing`: none. Doses are a table.
- `h-nx-epi`: `b-nx-img-caudal` (needle in the sacral hiatus).
- `h-nx-effects`: none. The falling pressure is an algorithm.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| neuraxial-needle-path-midline-paramedian | https://pmc-oa-opendata.s3.amazonaws.com/PMC11522780.1/gr1.jpg | Midline and paramedian needle paths to the epidural space | Image: BJA Educ 2024;24(10):361-70, CC BY 4.0, via PMC | 1e88f051cd9927d57b436d6844328b09f7a3ba93d2245f1a1fc1fbfbdc532a45 |
| lumbar-spine-ultrasound-paramedian-oblique | https://pmc-oa-opendata.s3.amazonaws.com/PMC11671738.1/AJUM-27-210-g001.jpg | Lumbar spine ultrasound: paramedian sagittal oblique view | Image: Australas J Ultrasound Med 2024;27(4):210-7, CC BY 4.0, via PMC | 42dfbabf6d9d69419e49c78a7f38f6564264928518e63f6ab2a2726bd44b1380 |
| lumbar-spine-ultrasound-transverse | https://pmc-oa-opendata.s3.amazonaws.com/PMC11671738.1/AJUM-27-210-g002.jpg | Lumbar spine ultrasound: transverse interlaminar view | Image: Australas J Ultrasound Med 2024;27(4):210-7, CC BY 4.0, via PMC | 90210e41636df146fd92229267f58d82002e4430234d9535b6ca8539f740ecb4 |
| dermatomes-key-sensory-points | https://pmc-oa-opendata.s3.amazonaws.com/PMC10125238.1/mjms3002_art16_bcf1.jpg | Dermatomes and their test points | Image: Malays J Med Sci 2023;30(2):172-9, CC BY 4.0, via PMC | 18e53e8006e9b9fc9654085be64b0f236ef05e4b452d64f96fd7cb9e77835090 |
| caudal-block-sacral-hiatus-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC5346404.1/BMRI2017-9217145.005.jpg | Caudal block: needle in the sacral hiatus on ultrasound | Image: Biomed Res Int 2017;2017:9217145, CC BY 4.0, via PMC | 69446f714bdce719dac47623da654b122aa7e0ea5c30c628962b11c04bfd03f3 |

## Drawings wanted

- Position for a spinal: sitting, curved against straight back, with the gap between two spinous processes opening and closing; and lying on the side. After `b-nx-pos`.
- Side view of the layers in the midline (skin, fat, supraspinous, interspinous, ligamentum flavum, epidural space, dura, CSF), with what each feels like. After `b-nx-layers`.
- Hitting bone: three needle paths (deeper on the lower spine, shallower on the upper spine, same depth on the lamina) with the correction for each. After `b-nx-bone`. (An open drawing exists, PMC4124787 Figure 2, but it is 600 px wide.)
- Tips of a pencil-point, a cutting and a Tuohy needle side by side. After `b-nx-steps`.

## Coverage map

- Ligaments, end of the cord and sac, dermatomes, visceral pain -> `h-nx-anat`
- Spinal technique, dose, spread, adjuncts, failed spinal, wrong drug -> `h-nx-spinal`
- Epidural technique, test dose, caudal, spinal in children, combined spinal-epidural -> `h-nx-epi`
- Heart, breathing, bowel, bladder, high spinal, arrest -> `h-nx-effects`
- Contraindications, haematoma, infection, headache, blood thinners -> note 2 of this chapter
- Labour analgesia and caesarean -> obstetric anaesthesia chapter; continuous spinal -> one line only (test dose question)
- Added in the deepening: landmarks, paramedian route, what dermatomes are for, ultrasound -> `h-nx-anat`; position, steps, what the needle tells you, hitting bone -> `h-nx-spinal` (section split: doses, height and failure are now `h-nx-dosing`); the first twenty minutes and testing the level -> `h-nx-dosing`; loss of resistance as a hand skill, trouble table, caudal steps -> `h-nx-epi`

## Verify

- Review, 25 Dec 2026 (second agent). Confirmed: caudal 0.5, 1 and 1.25 mL/kg, limits of bupivacaine 2.5 mg/kg and ropivacaine 2 mg/kg, and spinal bupivacaine 1, 0.4 and 0.3 mg/kg by weight in children (ESRA and ASRA 2018, full PDF on esraeurope.org); tranexamic acid in the spine, mortality 50% (PMC10092362, PMC12070422); apnoea risk in babies born early (PMC12227213). Vasopressor doses: `DOSES.md`.
- Corrected: ropivacaine 0.2% at 1.25 mL/kg would pass its 2 mg/kg limit, so the separate limit is now given; caesarean spinal dose now 10 to 12 mg, as in the obstetric anaesthesia note; epidural onset 15 to 30 minutes, as in the surgery note.
- Removed: "wrong in half of patients" for judging the level; "most surgery" and "one anaesthetist for two tables" in India.
- Added: failed spinal, spinal in children, combined technique, two questions (wrong drug, caudal dose).
- Sources for the open facts, 26 Dec 2026:
  - Corrected: 12.5 to 15 mg for lower abdominal surgery. US label, bupivacaine spinal (12 mg); trials used 15 mg (PMC11798388, 2025). Change: now 12 to 15 mg (2.4 to 3 mL).
  - Confirmed: Saddle block 5 to 7.5 mg. US label (7.5 mg perineal); PMC11798388 (5 mg perianal).
  - Confirmed: Repeat after a failed spinal. Failed spinal for caesarean 2018, PMC6144559 (wait 20 minutes, full dose if no effect at all; less if partial).
  - Corrected: Breathing slows 6 to 18 h after spinal morphine. PMC3324739, 2012 and PMC3395154, 2012 (6 to 12 h); PMC8930253, 2022 (2 to 24 h). Change: now mostly 6 to 12 hours, reported up to 24; 24-hour watch unchanged.
- STILL OPEN: Bupivacaine figure for babies under 6 months (none given in the note, which only says to use less; safe).

## Deepened and illustrated, 26 Dec 2026 (writer; reviewed below)

- Hitting bone (deeper: more to the head; shallower: to the feet; same depth: off the midline; withdraw to under the skin first): PMC4124787, text and Figure 2.
- Paramedian entry 1 cm to the side and 1 cm below the upper spinous process, 10 to 15 degrees: PMC11034702, PMC13885862, PMC12296660, PMC12753128.
- Palpation is often wrong and usually too high: PMC9840403; Tuffier's line crosses higher in pregnancy: PMC4188763.
- Saline safer than air: PMC11134872, PMC10557188. Catheter 4 to 5 cm in the space, not over 5: PMC11043021, PMC12075973. One-sided block, draw back 1 to 2 cm: PMC3409945, PMC4482209.
- Caudal landmarks and 45 degrees: PMC5346404, PMC3531002.
- UNCHECKED (standard teaching): blood pressure every 1 to 2 minutes for 15 minutes; an epidural needs about ten times the dose of a spinal.
- The wrong-ampoule warning moved from `b-nx-adj` to its own trap `b-nx-txawarn`; the question on it now points there. No dose or answer was changed.

### Review of the deepened text, 26 Dec 2026 (another agent)

- Removed: "about ten times the dose of a spinal" (no source). It now says a much larger volume and dose.
- Added: gown, drape and 0.5% chlorhexidine in alcohol (0.5% used for neuraxial block in PMC10683467; the Association of Anaesthetists guideline page lists the subject, its full text was not read). Caudal: only 2 to 3 mm beyond the pop (ASRA, How I do it: caudal block, 2026), because the sac can end a few millimetres from the puncture in small infants (PMC3531002).
- Added, plain anatomy: thoracic epidurals only with a senior; do not push the introducer to the hilt in a thin patient (standard teaching).
- Confirmed: bone rules, paramedian, loss of resistance, catheter length and caudal position against the sources named above.
- Corrected: caption of the transverse ultrasound (how to mark the skin).
- All five pictures seen: hash, size and CC BY licence match.
- UNCHECKED (standard teaching): pressure every 1 to 2 minutes for 15 minutes.
