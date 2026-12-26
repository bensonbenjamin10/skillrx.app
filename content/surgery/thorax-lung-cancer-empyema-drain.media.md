# Media plan: chest surgery (ch. 60, order 1)

- `h-tx-lungca`: none. Fitness, extent and complications are tables; staging pictures belong to the medicine note.
- `h-tx-air`: none. A drawing of the triangle of safety and the rib bundle is a candidate for a later schematic.
- `h-tx-pus`: none. An open CT with the split pleura sign was found (PMC12754560) but it is small and shows a tuberculous fistula.
- `h-tx-infect`: `b-tx-hyd-img`, burst lung hydatid cysts with the water lily sign.
- `h-tx-med`: none. Compartments and stages are tables.

No active lesson: two algorithms (`b-tx-emp-algo`, `b-tx-haem-algo`) carry the decisions.

## Coverage map
- Anatomy, staging, TNM 9, fitness, extent, VATS lobectomy, nodes, neoadjuvant treatment, Pancoast, carcinoid, metastases, mesothelioma, complications: `h-tx-lungca`
- Drain insertion, care, removal, surgery for pneumothorax: `h-tx-air`
- Empyema stages, enzymes, VATS, decortication, open window, TB empyema: `h-tx-pus`
- Tuberculosis surgery, bronchiectasis, aspergilloma, abscess, haemoptysis, hydatid: `h-tx-infect`
- Mediastinal masses, thymoma, myasthenia, pectus, chest wall tumour, foreign body, tracheal stenosis: `h-tx-med`
- Left out: chest trauma and tension pneumothorax steps (trauma notes); screening, nodules, drug treatment of advanced cancer and small cell cancer (medicine); lung transplant (transplant chapter); diaphragmatic hernia of the newborn (neonatal chapter).

## Verify

Checked by the builder on 25 Dec 2026 through Europe PMC. "Confirmed" means the cited paper states the figure.
1. Confirmed: stairs 22 m, shuttle 400 m, VO2 max 10 and 20 (PMC10577193, PMC7704118, PMC6194844). CheckMate 816 pCR 24.0 against 2.2%, 5-year survival 65.4 against 55.0% (PMC13762224); KEYNOTE-671 survival gain (PMC13654980). Three N2 stations including 7 (PMC13258663). MARS 2 (PMID 38740044). Drain removal at 450 mL a day (PMC12433035, PMC12577217). Alteplase 10 mg with DNase 5 mg, six doses (PMC11899816). Triangle of safety (PMC13718785). TNM 9 thymic T categories (PMID 37634808, 37689391). MGTX (PMC11846739). Preoperative albendazole avoided in intact lung cysts, capitonnage (PMC12036369).
2. Agrees with the medicine and trauma notes: pH 7.2, 1.5 L limit, tube sizes, albendazole dose, TNM of lung cancer.

Review, 25 Dec 2026 (separate agent):
3. Corrected: albendazole for lung hydatid. WHO 2025, recommendation 7 (uncomplicated lung cysts up to 5 cm): surgery; none before surgery; after surgery when spillage is suspected or has occurred (guideline PDF, iris.who.int). The note had said it follows every operation.
4. Corrected: two question references that did not fit (the ERAS guideline for a bronchopleural fistula; MGTX, which excluded thymoma). Nodes added to the thymoma table (PMC12650598, PMC8794289).
5. Added: resection of resistant TB after at least 2 months of drugs and culture conversion; WHO recommendation covers lobectomy or wedge, not pneumonectomy (tbksp.who.int node 3039). Surgery after 4 to 6 months of failed treatment confirmed (PMC13367555).
6. Confirmed: ppo 60 and 30% scheme (PMC6473925); surgery 4 to 6 weeks after the last drug cycle (PMC13736008, PMC13510335); Haller 3.25 (PMC13373077), bar 2 to 3 years (PMC13559451); lidocaine 3 mg/kg (same as the anaesthesia note).
7. Picture: sha256 matches, CC BY, panels match the caption, no names in the margins.
8. UNCHECKED: empyema stage times; suction after 48 hours; thymoma follow-up of 10 years.

- Fact check 25 Dec 2026: confirmed suction after 48 hours (NHS Scotland chest drain guide; BTS 2023 sees no proof of benefit); corrected empyema stage times to about 5 to 14 days and from about 2 to 4 weeks (PMC12755960, PMC12468689, Medscape 298485; sources vary).
- Book check 26 Dec 2026 (Bailey & Love 28e ch 60, pp 974-996): confirmed 19 segments and the predicted value sum, shuttle 400 m, triangle of safety, blunt entry above the rib, no routine suction, no clamping of a bubbling drain, three empyema stages (no day ranges given), indications for pneumothorax surgery, fistula nursed operated side down, surgery for localised TB and bronchiectasis; corrected nothing; added 30-day rule after infarction, posterolateral thoracotomy, no suction on a post-pneumonectomy drain, recurrence of pneumothorax, VATS talc for malignant effusion, sequestration; book differs on VO2 max (15), predicted FEV1 (40%), size limit for smaller resections, N2 disease, timing of surgical referral. Still open: thymoma follow-up of 10 years (not in the book).

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| lung-hydatid-water-lily | https://pmc-oa-opendata.s3.amazonaws.com/PMC13178500.1/eajm-58-2-251325_f008.jpg | Ruptured lung hydatid cysts on X-ray and CT, with the water lily sign (Figure 8) | X-ray and CT: Eurasian J Med 2026;58(2):e251325, CC BY 4.0, via PMC | 088ee0b19327fe78de4501643519225a1a17852a0b29d09ce55961b18cd4d4aa |

`license_code` is "CC BY" in the PMC open-data JSON. Looked at by eye: no names or makers in the margins. 793 x 464.
