# Media plan: Cardiac arrest: CPR and what is different in theatre (Morgan & Mikhail 7e, chapter 55)

- `h-ca-basic`: end-tidal carbon dioxide over the last 20 minutes, by outcome.
- `h-ca-als`: ECG strips of VF and torsades de pointes; ECG of high potassium. The two paths and the causes are tables; the decision is the algorithm.
- `h-ca-or`: anaesthetic chart of asystole at gas filling. Differences are a table.
- `h-ca-post`: none. Targets are a list.
- `h-ca-young`: none. Child figures are a table.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| arrest-end-tidal-co2-outcome | https://pmc-oa-opendata.s3.amazonaws.com/PMC11227078.1/jamanetwopen-e2419274-g003.jpg | End-tidal carbon dioxide over time in cardiac arrest, by outcome (Figure 3) | Chart: JAMA Netw Open 2024;7(7):e2419274, CC BY 4.0, via PMC | eaea4d4951deace4ec1f4732dcd27b7125007535736fdf4f930bd00eba03f08e |
| vf-paddles-strip (already in the library; reuse, do not re-import) | https://pmc-oa-opendata.s3.amazonaws.com/PMC13455840.1/cureus-0018-00000112463-i01.jpg | Ventricular fibrillation recorded by emergency medical services (Figure 1) | ECG: Cureus 2026;18(7):e112463, CC BY 4.0, via PMC | 9f20e6be1c3ff7e1bb3eeebbd29667dc8dd1dc5ffdd0c7302da9a507104a4d76 |
| torsades-monitor-strip (already in the library; reuse, do not re-import) | https://pmc-oa-opendata.s3.amazonaws.com/PMC13789860.1/fmed-13-2021656-g002.webp | Monitor ECG showing ventricular ectopics and sudden-onset torsades de pointes (Figure 2) | ECG: Front Med (Lausanne) 2026;13:2021656, CC BY 4.0, via PMC | 6e2e406aab62969924e35689e4726a532ebb0a2f832fa90a96c26f0443b7f7c8 |
| lytes-hyperkalaemia-peaked-t-ecg (already in the library; reuse, do not re-import) | https://pmc-oa-opendata.s3.amazonaws.com/PMC13708270.1/cureus-0018-00000116978-i01.webp | Hyperkalaemia ECG with bradycardia and peaked T waves (Figure 1) | ECG: Cureus 2026;18(9):e116978, CC BY 4.0, via PMC | 172f065e0cda93a925462eafbc70645e1bf6ba1ef166e9b500be4648bad92172 |
| laparoscopy-asystole-anaesthetic-chart | https://pmc-oa-opendata.s3.amazonaws.com/PMC13615560.1/cureus-0018-00000115281-i02.webp | Anaesthetic record of asystole at gas filling for laparoscopy (Figure 2) | Chart: Cureus 2026;18(8):e115281, CC BY 4.0, via PMC | e536882730a4baeb85863a5376dddb957ea0bd734d1b6535c71ff5513705c41d |

## Drawings wanted

- Hand position, straight arms and pad positions on one drawing. After `b-ca-push`.

## Coverage map

- Recognition, roles, why compressions must not stop, technique, ventilation, access, capnography -> `h-ca-basic`
- Rhythms, giving a safe shock, both paths, drugs, algorithm, torsades, reversible causes, echo, UK and US differences -> `h-ca-als`
- Perioperative arrest: NAP7, how it shows, first 20 seconds, adrenaline steps, prone, reflex asystole, heart surgery, pregnancy, injury, allergy, potassium, high spinal -> `h-ca-or`
- Care after return of circulation, temperature, prognosis -> `h-ca-post`
- Children, stopping, family and debrief, India -> `h-ca-young`
- Newborn life support -> left out: newborn note. Tachycardia and bradycardia with a pulse -> cardiovascular disease and autonomic drug notes

## Verify

- Review of the deepened text, 26 Dec 2026 (second agent, not the writer). All pictures opened, sha256, size and licence checked; all five kept.
- Corrected: the first 20 seconds in theatre put compressions last; they now come straight after the call. Potassium in torsades only if it is low; the 20 mmol bolus over 2 to 3 min only while the heart has stopped.
- Corrected: the asystole chart caption: atropine was given first, and the patient was not simply "healthy" (PMC13615560).
- The flat trace trap, the gas filling question and the algorithm were moved, so that no answer sits just above its question. Child sums redone: 12 kg, 120 micrograms, 1.2 mL, 48 J.
- New, 26 Dec 2026. Confirmed on resus.org.uk (2025, adult advanced life support, read): open oxygen at least 1 m from the chest, closed circuit may stay on; charge during compressions; fine VF is shocked; no manual compressions during a shock; no decision on one low carbon dioxide value; a large right ventricle alone does not prove a lung clot; no routine calcium or bicarbonate.
- Confirmed: magnesium 2 g IV in torsades (reviewed medicine note `arrest-resuscitation`; PMC12687037 gives 1 to 2 g over 15 minutes); pulse to zero at gas filling, back after gas out and one round of CPR (PMC13615560, case; atropine 1 mg was given first); carbon dioxide rises before return of circulation (PMC11227078).
- Changed: the echo line listed a "swollen right heart" as a finding to act on; it now carries the 2025 caution above.
- Standard teaching, no single source read: amiodarone lengthens the QT interval, so not in torsades; drugs that cause it.
- No dose, energy or limit changed.
- Confirmed on resus.org.uk (2025, pages read 26 Dec 2026): pauses, 150 J or more, pad position, vector change after three shocks, up to three stacked shocks when witnessed and monitored, adrenaline and amiodarone timing, lignocaine 100 then 50 mg, two attempts at a vein, 50 to 100 microgram adrenaline steps and then 1 mg, systolic under 50, end-tidal carbon dioxide 25 mmHg and diastolic 30, potassium and hypothermia rules, 60 to 90 min CPR after thrombolysis, resternotomy within 5 min up to 10 days, lipid dose.
- Confirmed on the same site: 94 to 98%, 35 to 45 mmHg, mean over 60 to 65, 37.5 °C or less for 36 to 72 h, no active warming from 32 to 36 °C, the six signs and the rule of two at 72 h. Child: 5 breaths, 15 to 2, under 60, 10 micrograms/kg, 4 J/kg, 5 mg/kg, breath rates by age (node 36439).
- Confirmed: NAP7 881 arrests, causes 17, 9 and 7% (PMID 37972476); 75% survived the event, 52% to discharge (PMID 37972480). CARO 1.3% bystander CPR, 80 patients (PMC5496828). Registry 28% (PMC13462460). First ECG misleads within 8 min (PMC12594240).
- Corrected: survival to discharge was 44%, now 52% as published; "stop for a jump in carbon dioxide" now needs a second sign; "fewer than 1 in 50 Indians" replaced by the study figures; atropine 0.6 mg repeated.
- Confirmed 26 Dec 2026: atropine 600 micrograms for bradycardia at gas filling (Association guideline, cited in PMC12302295; that patient needed the gas let out and CPR); 20 minutes of asystole, and carbon dioxide under 10 mmHg after 20 minutes (LITFL, Cessation of CPR). AHA figures are taken from the reviewed medicine note `arrest-resuscitation`.
