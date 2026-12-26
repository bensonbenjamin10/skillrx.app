# Media plan: Kidneys: protecting them, and anaesthesia when they have failed (Morgan & Mikhail 7e, chapters 30 and 31)

- `h-ki-phys`: none. Diuretics are compared in a table.
- `h-ki-aki`: none. The decision is an algorithm; KDIGO stages are a table.
- `h-ki-ckd`: photograph of a used fistula after `b-ki-body`; ECG with broad QRS after `b-ki-ktx`.
- `h-ki-tx`: none.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| dialysis-fistula-aneurysm-arm | https://pmc-oa-opendata.s3.amazonaws.com/PMC12662195.1/cureus-0017-00000095673-i01.jpg | Arm with a brachiocephalic dialysis fistula and aneurysms of its vein (Figure 1) | Photo: Cureus 2025;17(10):e95673, CC BY 4.0, via PMC | b967396b10305c0743daeb0eee485002c1b9e6d61ff70fc6db6f5bffdbe91068 |
| hyperkalaemia-broad-qrs-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC11060113.1/cureus-0016-00000057321-i02.jpg | ECG in severe hyperkalaemia: broad QRS complexes without P waves (Figure 2) | ECG: Cureus 2024;16(3):e57321, CC BY 4.0, via PMC | 27ce92c4f310fd3624f5e255a7161602ff03402942a167fe554a270ad2c9220e |

Every picture was looked at. `license_code` is "CC BY" for each in the PMC open-data JSON. No faces, hospital names or patient numbers.

## Drawings wanted

- Nephron with one glomerulus: wide vessel in (prostaglandins, blocked by NSAID), tight vessel out (angiotensin, blocked by ACE inhibitor), and the five diuretic sites. After `b-ki-tools`.

## Coverage map

- Renal blood flow, autoregulation, anaesthetic effects, diuretics (chapter 30) -> `h-ki-phys`
- KDIGO staging, causes, risk, prevention, contrast -> `h-ki-aki`
- Dialysis patient, induction, fluids, drugs, potassium, uraemic bleeding -> `h-ki-ckd`
- Transplant, fistula surgery, rising creatinine, dialysis in India -> `h-ki-tx`
- Suxamethonium in kidney failure -> also the muscle relaxant note; opioids -> the analgesics note
- Active lesson -> left out: the algorithm carries the decision
- Beginner pass, 26 Dec 2026. Added: why the two drug groups harm a dry kidney, creatinine lag, when dialysis is needed today, care of the fistula in theatre step by step. The day 1 algorithm moved from the last section to `h-ki-aki`.

## Verify

- Review, 26 Dec 2026 (second agent, not the writer).
- Confirmed: KDIGO 2012 stages and definition (PMC12468136, PMC13860627). The KDIGO 2026 AKI and AKD guideline was found only as a public review draft (kdigo.org, March 2026); the note calls it a draft. Its text was read: buffered crystalloid, no starch, mean pressure over 65, 1 to 2 kg gain at 24 h, no dopamine, amino acids in heart surgery. RELIEF 8.6% against 5.0% (same draft).
- Confirmed: longer gap between dialysis and surgery, more deaths, 1 day best (PMC9634601); desmopressin 0.3 micrograms/kg over 20 to 30 min, effect in 30 to 60 min (PMC12687054); sugammadex label limit of 30 mL/min (PMC13578964); block better than local infiltration for fistulas (PMC13818088); noradrenaline and mean pressure 80 to 95 at reperfusion (PMC13579423); balanced fluid in transplant, potassium no different (PMC11589481); oliguria limit 0.3 mL/kg/h (PMC13771747, PMC13363048).
- Confirmed: BEST-Fluids 30% against 40% (Lancet 2023 abstract, PMID 37343576); PROTECTION 26.9% against 31.7%, no clear difference in deaths (NEJM 2024 abstract).
- Confirmed: twice-weekly dialysis is usual in Indian reports (PMC4663768, PMC4119332: 80%); another centre had 30% (PMC5434683), so the note says "centres that have reported it". National programme free below the poverty line: content/medicine/acute-kidney-injury.json.
- Corrected: the national programme was said to give free sessions to all and to arrange a pre-operative slot; "POQI and ADQI" was cited without a year or a source and was replaced; saline was only named as bad, now explained.
- Sources for the open facts, 26 Dec 2026:
  - Corrected: Potassium 5.5 to 6: go or wait. Edinburgh renal unit handbook, Surgery in ESKD (5.5 to 6.5 likely needs dialysis first; aims for under 5); American Family Physician 2002;66:1471 (no agreed limit; one study avoids general anaesthesia above 5.5). Change: row now says dialyse first if major surgery can wait.
  - Confirmed: Autoregulation 80 to 180 mmHg. PMC13059171, 2026; PMC9535437, 2022.
  - Confirmed: Dialysis heparin gone after 4 to 6 h. ASRA rule for IV heparin, 4 to 6 h with a normal aPTT (note neurax-complications); American Family Physician 2002 gives up to 2.5 h, so the note is on the safe side.
  - Corrected: Belly pressure over 20 mmHg stops the kidneys. Elevated intra-abdominal pressure review 2022, PMC9082714 (oliguria at 15 to 20, anuria at 30 mmHg). Change: now: urine falls from 15 to 20 mmHg and stops near 30.
- STILL OPEN: Potassium over 6: planned surgery waits (no guideline gives 6 as a limit; safe to keep: it is stricter than the Edinburgh 6.5 and is marked as common practice).
- Beginner pass, 26 Dec 2026 (writer; reviewed, see below):
  - Confirmed: when to dialyse, potassium 6.5 mmol/L or more and pH 7.15 or less (PMC13200139, narrative review 2026).
  - Confirmed: ECG case, potassium 8.5 mmol/L, QRS 216 ms, 103 ms after treatment (PMC11060113).
  - Standard teaching, no source read: feel the thrill before and after; bruit; no cuff on the arm.
- Review of the beginner pass, 26 Dec 2026 (third agent, not the writer). Every picture downloaded, sha256, size and licence checked, and looked at.
  - Numbers listed as missing were all present as words ("hours", "minutes"). Added: "within 7 days" for stage 1 creatinine (KDIGO 2012); sugar for at least 6 hours after insulin (agrees with the electrolyte note).
  - ECG alt text and caption now name the pause seen in V1 to V3.
  - Still standard teaching, no source read: thrill, bruit and cuff rules for the fistula arm.
