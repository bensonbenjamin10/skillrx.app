# Media plan: Watching the circulation: ECG, pressure lines and cardiac output (Morgan & Mikhail 7e, chapter 5)

- `h-cm-basic`: none. Short prose.
- `h-cm-art`: transducer level (`b-cm-transpic`), needle tip steps (`b-cm-dntppic`), wave shapes (`b-cm-artwpic`).
- `h-cm-cvp`: vein and artery on ultrasound (`b-cm-ijvpic`).
- `h-cm-out`: pulse pressure variation (`b-cm-ppvpic`).

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| arterial-transducer-level-diagram | https://pmc-oa-opendata.s3.amazonaws.com/PMC12733910.1/jcm-14-08616-g001.jpg | Where to level the arterial pressure transducer (Figure 1) | Drawing: J Clin Med 2025;14(24):8616, CC BY 4.0, via PMC | 29f44cbaf0b72e5c0f5c8dfc9f7f8d324a51ff2d63cc4192254538a426695125 |
| radial-artery-ultrasound-needle-tip-steps | https://pmc-oa-opendata.s3.amazonaws.com/PMC8121362.1/pone.0251712.g002.jpg | Following the needle tip into the radial artery with ultrasound (Figure 2) | Scan and drawing: PLoS One 2021;16(5):e0251712, CC BY 4.0, via PMC | c2a6ce7c96211df66d1d8e144b02931fe230116e492a606261682f4cf4f50e99 |
| arterial-waveform-damping-trace | https://pmc-oa-opendata.s3.amazonaws.com/PMC12733910.1/jcm-14-08616-g003.jpg | Normal, overdamped and underdamped arterial waves (Figure 3) | Trace: J Clin Med 2025;14(24):8616, CC BY 4.0, via PMC | 8939bca9023f2d90746bceac5f72d311a67097ad55c0620c10ea2a4b59dd72e5 |
| internal-jugular-carotid-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC13665494.1/healthcare-14-03272-g001.webp | Ultrasound of the internal jugular vein beside the carotid artery (Figure 1) | Scan: Healthcare (Basel) 2026;14:3272, CC BY 4.0, via PMC | d333b032808e3452e5affdf48e0be569bcd1dad7040e21a7c5b9d749f56a5f1f |
| pulse-pressure-variation-starling-diagram | https://pmc-oa-opendata.s3.amazonaws.com/PMC12696276.1/13613_2025_1608_Fig8_HTML.jpg | Pulse pressure variation and the heart curve (Figure 8) | Diagram: Ann Intensive Care 2025;15:192, CC BY 4.0, via PMC | a388be405f7aa7d0830bafda9d50a1308287b54d962b091aff527b95d4a2b0db |

## Drawings wanted

- The guidewire step of a central line: wire in the vein on ultrasound in cross-section and in long section, after `b-cm-cvpsafe`. PMC13280465 Fig 2 shows it but is 600 px.
- Normal venous wave under an ECG (a, c, x, v, y), with atrial fibrillation, cannon a waves, tricuspid regurgitation and tamponade below it, after `b-cm-waves`.

## Coverage map

- ECG leads, cuff -> `h-cm-basic`
- Arterial line, levelling, damping, wave, harm -> `h-cm-art`
- Site, waves, safe insertion, carotid injury -> `h-cm-cvp`
- Pulmonary artery catheter, flow monitors, pulse pressure variation, echo -> `h-cm-out`
- Left out: echo views (a skill), blood volume physiology (cardiovascular physiology note)
- Added: introduction, arterial line insertion and its faults, central line insertion in ten steps, care and removal, how damping works, how the venous wave matches the ECG, why pulse pressure varies
- New question `q-cm-slideq` and one card on arterial cannulation

## Verify

- Review, 25 Dec 2026 (second agent, not the writer).
- Confirmed: leave a dilator or large catheter in the artery and call a surgeon; no reliance on colour or pulse; manometry (ASA 2020, guidelinecentral.com summary; PMC9503793); wedge 4 to 12 mmHg (PMC13331994); grey zone of pulse pressure variation 8 to 13% (PMC13678481); 10% rise after leg raise (PMC13678481); Indian minimum of ECG, oximeter and cuff, also in regional anaesthesia, sedation and recovery (PMC3141143).
- Checked by arithmetic: 10 cm of water is 7.4 mmHg; 20 cm gives about 15 mmHg.
- Corrected: wedge 5 to 12 changed to 4 to 12; one algorithm label reworded ("Yes: arterial line").
- Removed: claims on the cost and reuse of transducer sets in India (no source).
- Sources for the open facts, 26 Dec 2026:
- Confirmed: CM5 electrode positions, lead I. ECG monitoring in theatre, Update in Anaesthesia 2000, https://e-safe-anaesthesia.org/e_library/05/ECG_monitoring_in_theatre_Update_2000.pdf (third electrode may sit anywhere, often the clavicle).
- Confirmed: II with V5 80%; with V4 over 90%. London, Anesthesiology 1988, abstract: 80% and 96%, https://bvbvf1.bib-bvb.de/vufind/PrimoRecord/cdi_proquest_miscellaneous_78385993.
- Confirmed: Right heart and pulmonary artery pressures. Reference ranges in PMC13653367, 2026 (0 to 8; 15 to 30 over 1 to 7; 15 to 30 over 4 to 12); Edwards card agrees within 1 to 5 mmHg.
- Confirmed: Mixed venous saturation 65 to 75%. OpenAnesthesia, mixed venous oxygen, https://www.openanesthesia.org/cv_physiology_mixed_venous_oxygen/ (StatPearls and Edwards say 60 to 80%).
- Confirmed: Cuff bladder 40% and 80%. Measuring blood pressure accurately, 2026, PMC13107338.
- Confirmed: Leg raise moves about 300 mL. PMC12941753, 2026; PMC11706070, 2024.
- Depth and pictures pass, 26 Dec 2026 (writer):
  - Confirmed: 20 gauge, entry at 30 to 45 degrees, lowered to about 15 degrees, 2 mm further (PMC13493603; 45 degrees with ultrasound, PMC13343293).
  - Confirmed: pressure bag 300 mmHg gives 3 to 6 mL/h (PMC12982938).
  - Confirmed: right internal jugular depth about height divided by 10 (PMC12375420, PMC11617712; right in only 48 to 74%, so the note calls it a first guess).
  - Confirmed: more arrhythmia with the wire beyond 20 cm (PMC13641977).
  - Confirmed: five sterile barriers and dry chlorhexidine (PMC12741089).
  - Confirmed: remove supine or head down with breath held, airtight dressing for 24 to 48 h (PMC13853728).
  - UNCHECKED, common teaching: two or three tries before asking someone else; small head turn.
  - No dose, limit or answer key was changed.
- Review of the deepened text, 26 Dec 2026 (second agent, not the writer). Every picture downloaded, hash and size matched, licence read, looked at.
  - Arterial and central line steps read against the sources above; needle direction made clear (head side of the probe, towards the feet), and colour of blood is not proof.
  - Removed: the chart of right heart waves (PMC8894225 Fig 2): 20 panels at 678 px, not readable on a phone, with misprints. Its place is under Drawings wanted.
