# Media plan: Urology: TURP syndrome, stones, robotic surgery (Morgan & Mikhail 7e, chapter 32)

- `h-gu-pos`: none placed; see Drawings wanted.
- `h-gu-turp`: CT cystogram of a bladder tear after `b-gu-spin`.
- `h-gu-scope`: X-ray of gas under the skin after `b-gu-lap`; drawing of steep head down after `b-gu-robo`.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| bladder-rupture-intraperitoneal-ct-cystogram | https://pmc-oa-opendata.s3.amazonaws.com/PMC8760024.1/cureus-0013-00000020479-i06.jpg | CT cystogram of intraperitoneal bladder rupture (Figure 6) | CT: Cureus 2021;13(12):e20479, CC BY 4.0, via PMC | d48fc71d673c5328d0a89ed9b34420474547677c5cf26a92500fddd56e0b2072 |
| laparoscopy-surgical-emphysema-cxr | https://pmc-oa-opendata.s3.amazonaws.com/PMC12809611.1/cureus-0017-00000099443-i02.jpg | Chest radiographs before and after robot-assisted surgery: severe subcutaneous emphysema (Figure 2) | X-ray: Cureus 2025;17(12):e99443, CC BY 4.0, via PMC | 59653e99e1c42687c98c9cf3dbd3925a6106fe2bcb054c73b76f88e8e55f77be |
| steep-trendelenburg-positioning-diagram | https://pmc-oa-opendata.s3.amazonaws.com/PMC11460411.1/1806-9339-rbgo-46-e-rbgo46-gf04.jpg | Correct positioning for steep Trendelenburg in pelvic keyhole surgery (Figure 4) | Diagram: Rev Bras Ginecol Obstet 2024;46:e-rbgo46, CC BY 4.0, via PMC | 237497446ec8594c328b79408774a3d90621b8d6b405f2d80afd17a4a4786078 |

Every picture was looked at. `license_code` is "CC BY" for each in the PMC open-data JSON. No faces, hospital names or patient numbers.

## Drawings wanted

- Leg in a support seen from the side: where the common peroneal and saphenous nerves are pressed. After `b-gu-nerve`.
- Resectoscope and fluid path: bag height of 60 cm, open vein, drained fluid, what "missing" means. After `b-gu-turpr`.
- Pneumoperitoneum: diaphragm up, carina moving onto the tube, squeezed vena cava. After `b-gu-lap`.

## Coverage map

- Lithotomy, nerve injury, compartment syndrome -> `h-gu-pos`
- TURP syndrome: cause, risk, signs, treatment, late onset, bipolar, choice of anaesthetic, perforation, obturator jerk -> `h-gu-turp`
- PCNL, gas in the belly, robotic prostatectomy, pain, shock waves, confusion after surgery, irrigation fluid in India -> `h-gu-scope`
- Kidney failure and transplant -> the kidney note
- Active lesson -> left out: the algorithm carries the decision
- Beginner pass, 26 Dec 2026. Added: how to raise and lower the legs, what a pneumoperitoneum is, how to run an ordinary laparoscopy, gas embolism. Length is over the light-note range because laparoscopy is taught here for the whole book.

## Verify

- Review, 26 Dec 2026 (second agent, not the writer).
- Confirmed: 4 hours at most with legs up, then 15 minutes down (PMC6772077; practice every 2 to 3 hours PMC12144681); bag at 60 cm, 60 minutes, 1 litre deficit with glycine (Northern Ireland health department policy HSS(MD)14/2015, read); 20 mL a minute, onset 15 minutes to 24 hours (LITFL, TURP syndrome); 2.5 litre saline limit is from hysteroscopy (PMC6712280, and content/gynaecology) and the note says so.
- Confirmed: 3% saline 150 mL, rise of 5, limit of 10 mmol/L in 24 h (PMC13019366 for the limit; agrees with content/surgery/prost-bph-retention.json, which gives 100 to 150 mL and 8 to 10).
- Confirmed: head-down tilt 25 to 45 degrees (PMC9146028); glaucoma, visual loss, gas under the skin (PMC13634019); pleural injury with supracostal entry (PMC12790831, PMC13686713); sepsis 1.4 to 4.4% after PCNL (PMC13598759); obturator block (PMC10896273); PROSPECT 2021 for prostatectomy, TAP block (abstract).
- Confirmed: sterile water as irrigant in an Indian centre, Pune (PMC2721519, 2007). "Many Indian centres" was not supported and was removed.
- Corrected: legs down "every 2 hours" and risk "after 3 to 4 hours"; "sodium under 120 with symptoms" (symptoms decide, not the number); undocking "under 60 seconds", "under 2 L of fluid" and "head up for 30 to 60 minutes" removed; perforation question cited the wrong EAU guideline.
- Sources for the open facts, 26 Dec 2026:
- Corrected: Spinal and general equal for death after TURP. Neuraxial vs general anesthesia, Urology 2021, matched US data: 30-day death odds 0.55 (0.33 to 0.92) with neuraxial, https://researchconnect.buffalo.edu/en/publications/neuraxial-vs-general-anesthesia-30-day-mortality-outcomes-followi/. Change: now says fewer deaths with a spinal in one large matched series, not a trial.
- Confirmed: Heart events equal. PMC9869224, 2023 (adjusted odds 1.14, 0.83 to 1.58).
- Reworded: Watch for the first 6 hours after PCNL. only a definition of early infection as within 6 h was found (PMC6492395). Change: number removed: watch closely in the hours after and go on watching on the ward.
- Beginner pass, 26 Dec 2026 (writer; reviewed, see below):
  - Confirmed: usual pressure 12 to 15 mmHg; for a slow pulse let the gas out, then atropine (PMC13615560, 2026).
  - Confirmed: gas embolism, stop the procedure and the gas (PMC12104621, 2025, office hysteroscopy); fall in end-tidal carbon dioxide in case reports (PMC12211142).
  - Positioning drawing: friction pad, chest strap, thigh to trunk 170 degrees, knee 90 to 120 degrees (PMC11460411). Rejected: a robot rendering that looks like a maker's picture (PMC12173331), a lithotomy photograph with exposed patient (PMC13581908).
- Review of the beginner pass, 26 Dec 2026 (third agent, not the writer). Every picture downloaded, sha256, size and licence checked, and looked at.
  - Confirmed: both legs moved together, to protect the pelvis (Association of Anaesthetists ergonomics guideline 2021, PMC9292255).
  - Gas embolism: added let the gas out, call for help, chest compressions without a pulse (PMC13135115, case 2026), and nitrous oxide off (standard teaching, no source read).
  - The bladder tear question moved, because the caption right above gave its answer.
