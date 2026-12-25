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
- Left out: individual Ranson items (named only); pancreatic trauma, chronic pancreatitis, cysts and cancer (planned chapter 72 notes, wave 3); congenital anomalies.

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

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| panc-won-walled-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC10849867.1/cureus-0016-00000051889-i03.jpg | Contrast CT showing pancreatic walled-off necrosis with a well-defined wall (Figure 3) | CT: Cureus 2024;16(1):e51889, CC BY 4.0, via PMC | dd7601d77944af3c9e764a0ce11f9bd596126aadd23494a5a7318ef333d760f2 |
| panc-infected-necrosis-gas-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13584811.1/cureus-0018-00000114726-i02.webp | Contrast CT showing gas bubbles within infected pancreatic necrosis (Figure 2) | CT: Cureus 2026;18(8):e114726, CC BY 4.0, via PMC | 6f29a25f678ce827ba51ba0e1e30c309d20da29d509ff5e3f1ca0ad107cc20c8 |

All: `license_code` "CC BY" in the PMC open-data JSON, looked at by eye, no face.
