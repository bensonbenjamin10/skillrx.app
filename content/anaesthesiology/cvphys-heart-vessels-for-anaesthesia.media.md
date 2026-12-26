# Media plan: Heart and vessels: the physiology behind every pressure drop (Morgan & Mikhail 7e, chapter 20)

- `h-cp-out`: heart curves (`b-cp-starpic`), pressure-volume loops (`b-cp-pvlpic`).
- `h-cp-cor`: none. Territories are a table.
- `h-cp-ref`: none. Reflexes are a list.
- `h-cp-do2`: none. The approach to low pressure is an algorithm.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| frank-starling-curves-fluid-bolus | https://pmc-oa-opendata.s3.amazonaws.com/PMC12716701.1/pone.0338504.g001.jpg | Heart curves for weak, normal and strong hearts, with a fluid bolus (Figure 1) | Diagram: PLoS One 2025;20(12):e0338504, CC BY 4.0, via PMC | 2cc18dcb87950940b1bd77c97c82a60c10e4775b87de249d6ed4d1fd7303f194 |
| pressure-volume-loops-afterload | https://pmc-oa-opendata.s3.amazonaws.com/PMC12842241.1/jcm-15-00659-g001.jpg | Pressure-volume loops: normal, and as afterload rises (Figure 1) | Diagram: J Clin Med 2026;15(2):659, CC BY 4.0, via PMC | 03f70e67191b9f08a4aa93336f751c95e3130a34ab4bd8deaa4c9640605b781c |

## Drawings wanted

- Left and right coronary flow through one heartbeat, under the aortic pressure (labels: systole, diastole, left flow almost nil in systole), after `b-cp-corp`.
- One normal pressure-volume loop with its four phases named and a second loop for more preload, more afterload and more contractility, after `b-cp-loop`: the PMC figure shows aortic stenosis only.

## Coverage map

- Output, preload, afterload, contractility, Starling, Laplace, pressure-volume loop, normal values -> `h-cp-out`
- Coronary perfusion, oxygen balance, coronary territories -> `h-cp-cor`
- Baroreceptors, cardiac nerves, named reflexes, autoregulation -> `h-cp-ref`
- Oxygen delivery, mixed venous saturation, action potential, effects of anaesthetics, low pressure -> `h-cp-do2`
- Venous waveform, pulmonary artery catheter -> the circulation monitoring note
- Active lesson -> left out: the algorithm carries the decision
- Added: introduction, a worked example of output against resistance, why the left ventricle is fed in diastole, steps for a new ST change, order of questions for a sudden slow pulse

## Verify

- Confirmed: mean pressure 60 to 65 or systolic 90 (AHA and ACC 2024, guideline summary read); atropine 20 micrograms/kg for critical and 10 for milder bradycardia (Quick Reference Handbook 2-6, read direct); registry 71.4% women, mitral stenosis 56% of women (PMC7772586); prevalence peak at 30 to 40 (PMC6477130); coronary oxygen extraction high at rest (PMC13894046, no figure).
- Corrected: mixed venous saturation 65 to 75%, as in the circulation monitoring note; an "Indian Council of Medical Research registry" could not be found and is replaced by the Himachal Pradesh registry; a reference that did not cover mixed venous saturation removed.
- Sources for the open facts, 26 Dec 2026:
- Confirmed: Atrial kick 20 to 25%, up to 40% in a stiff heart. Left atrial transport in aortic and mitral stenosis, abstract: 26% in controls, 39% in aortic stenosis, https://bvbvf1.bib-bvb.de/vufind/PrimoRecord/cdi_proquest_miscellaneous_84749689; StatPearls 20 to 30%.
- Confirmed: Oxygen extraction about 70%. PMC13131079, 2026 (60 to 80%); Deranged Physiology (60 to 70%).
- Confirmed: Coronary flow 250 mL/min, 5% of output. Deranged Physiology, coronary blood flow, https://derangedphysiology.com/main/cicm-primary-exam/required-reading/cardiovascular-system/Chapter%20476/coronary-blood-flow.
- Confirmed: Resting values: stroke volume 60 to 100, mean 70 to 105, index 2.5 to 4. Edwards normal haemodynamic parameters card, https://www.edwards.com/apm/Media/It/devices/decision%20support%20software/Normal%20Hemodynamic%20Parameters%20and%20Lab%20Values%20-EU%20Master.pdf.
- Confirmed: Lung resistance under 2 Wood units. ESC and ERS 2022 definition quoted in PMC13609463, 2026.
- Corrected: Systemic resistance 900 to 1,500. Edwards card, Vanderbilt card and PMC13379555 all give 800 to 1,200. Change: table: now about 800 to 1,200.
- Confirmed: Autoregulation 60 to 150 mmHg. PMC13899267; PMC13863311 (also says the limit varies).
- STILL OPEN: Ejection fraction 55 to 70% (not looked up in a source for this range; kept: common teaching, nobody acts on the edge of the range).
- Second check, 26 Dec 2026: Systemic resistance: "up to about 1,500 in some healthy adults" added. MSD Manual gives 1,130 with a standard deviation of 178, and the formula with mean 90, venous 5 and output 5 gives 1,360.
- Depth and pictures pass, 26 Dec 2026 (writer):
  - Arithmetic: with output unchanged, resistance down by a third takes a mean of 90 to about 60 mmHg.
  - No dose, limit or answer key was changed.
- Review of the deepened text, 26 Dec 2026 (second agent, not the writer). Every picture downloaded, hash and size matched, licence read, looked at.
  - Worked again: delivery about 1,000 mL/min, 1.2 mL of dissolved oxygen, mean of 60 after a third less resistance.
  - Corrected: "his heart is full enough" in the worked example (induction drugs also widen veins); "a block above T4 takes the pulse" now "slows the pulse".
