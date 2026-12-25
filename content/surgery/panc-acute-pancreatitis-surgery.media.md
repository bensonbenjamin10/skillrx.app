# Media plan: acute pancreatitis (ch. 72, order 1)

- `h-pn-dx`: none. Causes and criteria are text; Cullen and Grey Turner signs are rare and non-specific.
- `h-pn-sev`: none. Scores are tables.
- `h-pn-week1`: none; the lesson `b-pn-lesson` carries it (one patient from day 1 to drainage).
- `h-pn-local`: `b-pn-won-image` (wall, looks like fluid on CT) and `b-pn-gas-image` (gas means infection).
- `h-pn-after`: none. A CT angiogram of a pseudoaneurysm would teach; not searched within the time cap.

## Coverage map
- Anatomy, causes, diagnosis, use of CT: `h-pn-dx`
- Revised Atlanta, Marshall, Glasgow, Ranson, BISAP, APACHE II, CTSI: `h-pn-sev`
- Fluids, analgesia, feeding, antibiotics, ERCP, compartment syndrome, cholecystectomy: `h-pn-week1`
- Collections, infected necrosis, step-up, VARD, LAMS, pseudocyst: `h-pn-local`
- Pseudoaneurysm, venous thrombosis, colonic fistula, disconnected duct, ascites, follow-up: `h-pn-after`
- Left out: pancreatic trauma, chronic pancreatitis, cysts and cancer (planned chapter 72 notes, wave 3); congenital anomalies.

## Verify
Checked by the builder (25 Dec 2026):
- IAP 2025 text (Amsterdam UMC copy, read through a summarising fetch): Ringer's 1.5 mL/kg/h, targets, feeding, tube within 72 h, no prophylaxis, ERCP only with cholangitis, step-up, 3 to 4 weeks delay, embolisation, no anticoagulation for isolated splenic vein thrombosis, pressure above 20 mmHg.
- POINTER 39% antibiotics alone; PANTER 40% against 69%; MISER 11.8% against 40.6% (MDPI review 2026).
- HbA1c at 3 to 6 months then yearly: IAP 2025 through a secondary summary only.

From memory, please check:
1. WATERFALL overload 20.5% against 6.3%; bolus 10 mL/kg; the 250 to 500 mL/h older rate.
2. PONCHO 17% against 5%. APEC wording. ERCP "within 24 hours" with cholangitis (ACG 2024).
3. Modified Marshall cut-offs; Glasgow cut-offs in mg/dL; CTSI points.
4. PANTER: about a third (35%) needed drainage only. TENSION: fewer fistulas with endoscopy.
5. LAMS removal at about 3 to 4 weeks; drain 12 Fr or more; VARD incision about 5 cm.
6. "About a third" of necrosis becomes infected; exocrine insufficiency about a quarter; diabetes about one in five.
7. Meropenem 1 g 8-hourly.
8. Pancreatic ascites amylase usually above 1,000 U/L.

### Review (25 Dec 2026, claude-opus-5-6)
The shared page-fetch budget refused every fetch, so no guideline page was opened in this review. "Recall" means the reviewer agrees from knowledge only.
- Pictures: both downloaded; sha256, size and CC BY match; captions match. The walled-off necrosis CT has the cut-off tail of a number (four digits) at the top left corner: no name, date or hospital, so kept.
- CORRECTED: WATERFALL population (patients without moderate or severe disease at the start, not "mild disease").
- CORRECTED: triglyceride row. Insulin above all when glucose is high; plasma exchange not routine. Basis: recall and titles of 2025 to 2026 papers only; the IAP 2025 wording is open at that review.
- ADDED from recall: Ranson items (non-gallstone version) and a card.
- WATERFALL arms, compartment syndrome definition, no routine needle aspiration, 3 to 4 weeks delay: consistent with the reviewed medicine pancreatitis note (ACG 2024, IAP 2025).
- Items 2 to 8: recall, no change; source not opened.
- open at that review: HbA1c at 3 to 6 months then yearly (secondary summary only); 6 weeks or more before cholecystectomy with collections.

### Source check, 25 Dec 2026 (open-access full text through Europe PMC)

This section gives the current state of every item marked "open at that review" above. "Confirmed" means the cited paper, often a review quoting the guideline, states the figure.

- Triglycerides. IAP 2025 as summarised in PMC13115593: fasting, insulin above all in diabetes, plasmapheresis can be considered on weak evidence. Ibero-Latin American guideline 2026 (PMC13240590): fasting and insulin, blood purification only above 5,000 mg/dL. CORRECTED: "not routine" now "may be considered in extreme cases, benefit unproven".
- Cholecystectomy: same admission in mild disease confirmed (PMC13115593). With collections: wait until they resolve or settle (WSES 2019, PMC6567462), 6 to 8 weeks (PMC11670795), 8 weeks after discharge if none (PMC13240590). CORRECTED to "6 to 8 weeks or more". The IAP 2025 wording on collections is UNCHECKED; the note does not quote it.
- HbA1c: first check at 3 to 6 months then periodically confirmed (PMC13478238), yearly (PMC10415972). CORRECTED: the credit to IAP 2025 removed.
- Confirmed: urgent ERCP only with cholangitis, within 24 hours (PMC13115593).

- Book check 26 Dec 2026 (Bailey & Love 28e ch 72, pp 1260-1277): confirmed Ranson and Glasgow items, CRP 150 mg/L, Atlanta grades, 4-week wall, no routine anticoagulation for splenic vein thrombosis, cholecystectomy in the same admission; corrected nothing; added pancreas divisum, drug causes, octreotide and skin care in fistula, open necrosectomy steps; book differs on ERCP timing, prophylactic antibiotics, fluid rate, needle aspiration (kept the note's guidelines). SHARP trial: no reduction in attacks, from a search summary (https://www.healio.com/news/gastroenterology/20250611/ercp-makes-no-difference-in-acute-pancreatitis-risk-for-patients-with-pancreas-divisum), full paper not opened; reviewer confirmed the result and citation (JAMA 2026;335(8):682-92) in PMC13766577 and PMC13758977. Not in the book: Marshall cut-offs, CT severity points, stent removal time, meropenem dose, follow-up HbA1c.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| panc-won-walled-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC10849867.1/cureus-0016-00000051889-i03.jpg | Contrast CT showing pancreatic walled-off necrosis with a well-defined wall (Figure 3) | CT: Cureus 2024;16(1):e51889, CC BY 4.0, via PMC | dd7601d77944af3c9e764a0ce11f9bd596126aadd23494a5a7318ef333d760f2 |
| panc-infected-necrosis-gas-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13584811.1/cureus-0018-00000114726-i02.webp | Contrast CT showing gas bubbles within infected pancreatic necrosis (Figure 2) | CT: Cureus 2026;18(8):e114726, CC BY 4.0, via PMC | 6f29a25f678ce827ba51ba0e1e30c309d20da29d509ff5e3f1ca0ad107cc20c8 |

All: `license_code` "CC BY" in the PMC open-data JSON, looked at by eye, no face.
