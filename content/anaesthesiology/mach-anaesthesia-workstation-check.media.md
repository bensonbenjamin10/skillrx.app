# Media plan: The anaesthesia machine: gas path, safety devices and the check (Morgan & Mikhail 7e, chapter 4)

- `h-mw-path`: pressure zones (`b-mw-zonepic`) and flowmeter order (`b-mw-flowpic`).
- `h-mw-vap`: splitting of gas in a vaporiser (`b-mw-vappic`).
- `h-mw-check`: none. The check is a numbered list; the high-pressure drill is an algorithm.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| anaesthesia-machine-pressure-zones-diagram | https://pmc-oa-opendata.s3.amazonaws.com/PMC3821264.1/IJA-57-472-g001.jpg | High, intermediate and low pressure systems of the anaesthesia machine (Figure 1) | Drawing: Indian J Anaesth 2013;57(5):472-80, CC BY-NC-SA, via PMC | 26a8718665505beea051c4eda6fb80de97ea95c3cf092b25d72f5ccda2115a20 |
| flowmeter-sequence-oxygen-last-diagram | https://pmc-oa-opendata.s3.amazonaws.com/PMC3821264.1/IJA-57-472-g007.jpg | Unsafe and safe order of flowmeter tubes (Figure 7) | Drawing: Indian J Anaesth 2013;57(5):472-80, CC BY-NC-SA, via PMC | de45cf91dfe5711ce50f762b4efec5ae142d4d6f2051295adf2a4ad57603e91b |
| vaporiser-variable-bypass-diagram | https://pmc-oa-opendata.s3.amazonaws.com/PMC3821262.1/IJA-57-455-g006.jpg | Splitting of the fresh gas in a variable-bypass vaporiser (Figure 2) | Drawing: Indian J Anaesth 2013;57(5):455-63, CC BY-NC-SA, via PMC | dda60ee29ca9f2699f0db8c651848dba7fc1d16a69fb4031610d34c3600016cc |

## Drawings wanted

- Rising against hanging bellows, joined and disconnected (labels: driving gas, patient gas, leak), after `b-mw-vent`. The PMC drawing found (PMC3821261 Fig 4) is too small to read.

## Coverage map

- Pressure zones, cylinders, pipeline failure, hypoxic-mixture devices, flush, low flow -> `h-mw-path`
- Vaporisers, wrong agent, altitude, ventilators, fresh gas and tidal volume -> `h-mw-vap`
- Daily check, check between cases, machine failure, high airway pressure, scavenging -> `h-mw-check`
- Circle, absorbent and Mapleson systems -> breathing systems note
- Left out: flowmeter physics, ventilator waveforms (respiratory chapters), environmental harm of agents (inhalation agents note)
- Added: introduction, how each guard works and what it misses, why a vaporiser splits gas, reasons for each step of the check, how to halve the fault in high pressure

## Verify

- Review, 25 Dec 2026 (second agent, not the writer).
- Confirmed: waste gas limits 2 ppm volatile and 25 ppm nitrous oxide (NIOSH, PMC12990370; Italy uses 50 for nitrous oxide, PMC13394691); Indore 2016 pipeline death (The News Minute report); Indian Society of Anaesthesiologists 2007: oximetry and expired carbon dioxide mandatory (quoted in PMC3141143); vapour pressures agree with the inhalation agents note.
- Checked by arithmetic: 660 L at 2,000 psi, 165 L at 500 psi, 16 min at 10 L/min; 167 mL added to a breath at 6 L/min, rate 12, 1 to 2.
- Corrected: the wrong-gas question now rests on a block that teaches pipeline failure.
- Removed: the claim that many smaller Indian hospitals still use bare Boyle's machines (no source).
- Sources for the open facts, 26 Dec 2026:
  - Confirmed: Oxygen 660 L at 2,000 psi; nitrous oxide 1,590 L at 745 psi. OpenAnesthesia, Medical gas systems.
  - Corrected: A quarter left when the nitrous oxide gauge falls. OpenAnesthesia, Medical gas systems (about 250 L, 16%). Change: now "less than a quarter", in the table and the card.
  - Confirmed: Oxygen flush 35 to 75 L/min. PMC3695256, 2013; University of Florida Virtual Anesthesia Machine.
  - Confirmed: Hypoxic guard about 25%. University of Detroit Mercy, Anesthesia Gas Machine (25% with nitrous oxide).
  - Confirmed: Leak test 30 cmH2O for 10 seconds. PMC9373492, 2021.
- Depth and pictures pass, 26 Dec 2026 (writer):
  - Confirmed: desflurane vaporiser is heated and pressurised (PMC3821263: sump at 39 °C).
  - Arithmetic: sevoflurane 160 of 760 mmHg is about 21%.
  - No dose, limit or answer key was changed.
- Review of the deepened text, 26 Dec 2026 (second agent, not the writer). Every picture downloaded, hash and size matched, licence read, looked at.
  - New text agrees with the checked text; vapour pressures, 21% saturated sevoflurane and cylinder sums worked again.
  - Corrected: the analyser row said it can miss "nothing"; it only warns. Flowmeter caption: "not the last tube", since the second drawing has oxygen in the middle.
  - Added: two vaporisers on together give both vapours.
