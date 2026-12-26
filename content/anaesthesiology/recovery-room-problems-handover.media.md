# Media plan: The recovery room: the first hour after surgery (Morgan & Mikhail 7e, chapter 56)

- `h-rr-in`: none: handover is a list and the score a table.
- `h-rr-lung`: electrode sites at the wrist (`b-rr-tofpic`); chest X-ray of negative-pressure oedema (`b-rr-npopic`).
- `h-rr-circ`: none: causes are a table.
- `h-rr-wake`: none: the decision is an algorithm.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| tof-electrodes-wrist-hand | https://pmc-oa-opendata.s3.amazonaws.com/PMC12609800.1/jcm-14-07462-g002.jpg | Electrode sites for train-of-four at the wrist and hand | Drawing: J Clin Med 2025;14(21):7462, illustration courtesy of Senzime AB, via PMC | 96334b6434381d586d9f60234d0bea7ae848bb64a43d71cd5632149ff95c7acf |
| negative-pressure-oedema-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13482065.1/cureus-0018-00000112936-i01.jpg | X-ray: negative-pressure pulmonary oedema after extubation | X-ray: Cureus 2026;18(7):e112936, CC BY 4.0, via PMC | 2e97b6c39eadef48836042bb8d826d9dca4079d937d2bb01717613f1bde480d3 |

## Drawings wanted

- Neck haematoma after thyroid surgery: front and side view. Labels: tense swelling, transverse wound, clot under the muscles, compressed veins, swollen larynx, trachea; layers to open (skin, muscles). After `b-rr-neck`.

## Coverage map

- Handover, staffing, flushing lines, Aldrete score, discharge, sleep apnoea -> `h-rr-in`
- Hypoxia, residual block, opioid, negative pressure oedema, neck haematoma, stridor -> `h-rr-lung`
- Low and high pressure, bleeding, heart injury -> `h-rr-circ`
- Slow waking, pain, shivering, vomiting, agitation, bladder -> `h-rr-wake`
- Nausea in depth -> aspiration and nausea note. Day-case discharge -> day surgery note
- Added: why the hour is dangerous, full handover, all three columns of the Aldrete score, bedside order when saturation falls, weakness against sleepiness, why haemoglobin is late, why patients shiver -> all sections

## Verify

- Confirmed: Aldrete pressure within 20% and saturation over 92% on air (PMC13706019, PMC11743695); heart injury 17.9%, 30-day deaths 8.5 against 1.2% (PMC13882753); over 90% silent (same paper, VISION); tramadol 0.5 mg/kg for shivering (PMC6937868); negative pressure oedema clears without diuretic (PMC13482065); SCOOP and "open before the tube" (PMC9291554 and the reviewed airway note).
- Agrees with reviewed notes: naloxone 40 to 100 micrograms every 2 to 3 min, 30 to 90 min effect, morphine 2 to 3 mg steps (analgesics); flumazenil 200 micrograms (complications); pethidine 12.5 to 25 mg (temperature); physostigmine 0.5 to 1 mg.
- Corrected: heart injury "1 in 6 to 8, trebles deaths" replaced by pooled figures; lung water clears in 24 to 48 h, not 24.
- Checked in sources, 26 Dec 2026:
  - Bladder threshold 500 to 600 mL: corrected. 500 mL used as the threshold for a catheter (Non-invasive bladder volume measurement, 2018, PMC6209055); 400 to 500 mL is the general assumption (2021, PMC8317857). Change: now "over about 500 mL".
  - Labetalol at 180/110: softened. No source seen for 180/110 as a recovery room trigger; labetalol by titrated IV doses, not in asthma (NYSORA hypertension page; MSD Manual). Change: threshold removed: "if it stays dangerously high"; dose left, as in the hypotensive note.
  - Staffing: confirmed. Association of Anaesthetists, Immediate post-anaesthesia recovery 2013 (PDF read): one-to-one until airway control, stable and able to communicate; no fewer than two staff.
- Deepened for beginners, 26 Dec 2026 (new facts):
  - Aldrete score, 0, 1 and 2 points (PMC13706019).
  - Throat muscles need a ratio over 0.9 while the diaphragm is adequate at 0.7 (PMC11566562, PMC11024486).
  - Shivering: oxygen use up two- to fourfold or more (PMC12843433, PMC13477116).
  - Extra oxygen masks hypoventilation (PMC8193886).
  - The electrode drawing is "courtesy of Senzime AB" inside a CC BY paper, so LEGAL-PENDING.
- Review of the deepened text and pictures, 26 Dec 2026 (second agent). All pictures downloaded, sha256, size and licence checked, and looked at.
  - Removed: neck haematoma photograph (PMC12580173). It shows the lower half of the face with mouth, chin and jaw, so the patient could be recognised. PMC12186709 shows a face too.
  - Confirmed: film clear about 20 hours after the event (PMC13482065); electrode sites (PMC12609800).
