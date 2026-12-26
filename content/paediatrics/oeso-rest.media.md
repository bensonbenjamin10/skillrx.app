# Media plan: The child who cannot swallow: burns, batteries, strictures and hiatus hernia

- `h-oer-swallow`: none. Causes and hernia types are tables; no pictures in this set.
- `h-oer-burn`: none. Agents, battery steps and the corrosive pathway are tables and an algorithm.
- `h-oer-gut`: none. Development is one table.

## Coverage map

- Obstructing disorders of the oesophagus (chapter 366): `b-oer-ask`, `b-oer-causes`; strictures in `b-oer-case`
- Embryology, anatomy and function of the oesophagus (364): `b-oer-anat`, `b-oer-dev`
- Hiatal hernia (368): `b-oer-hiatus`, `b-oer-volv`
- Normal development of the stomach and intestines (374): `b-oer-dev`
- Added by the brief: corrosives (`b-oer-agents` to `b-oer-steroid`, grades in `b-oer-zargar`, `b-oer-case`) and button battery (`b-oer-battery`, `b-oer-after`). Other swallowed objects are in "surgabdo-pyloric-intussusception-appendix".
- Left out: achalasia and motility treatment, reflux doses (ger-vomiting-pain-constipation); atresia repair (surgery notes)

## Verify

Confirmed while building:
- Corrosive endoscopy only with symptoms or mouth lesions, within 24 hours; Zargar grades; discharge of 0 to 2a; steroid only in 2b; rule of three; balloon or bougie: ESGE/ESPGHAN 2017, author copy read.
- Steroid name: the guideline prints dexamethasone 1 g/1.73 m2; the trial it rests on (Usta, Pediatrics 2014) used methylprednisolone (PubMed title and abstract).
- Button battery: honey 10 mL every 10 minutes, at most 6 doses, over 12 months, within 12 hours; out within 2 hours; airway tube; 50 to 150 mL of 0.25% acetic acid; chest imaging in 24 to 48 hours; stomach battery rules; film again in 7 to 14 days: ESPGHAN 2026, PMC13539702. Agrees with content/surgery/paedgen-common-surgical-problems and with surgabdo-pyloric-intussusception-appendix.
- Congenital stenosis: cartilage type resists dilatation and often needs surgery: PMC13204925.
- Dilatation from week 3 to 6, every 1 to 3 weeks: agrees with content/surgery/oeso-gord-achalasia-perforation.

Reviewer (26 Dec 2026):
- Confirmed: methylprednisolone 1 g/1.73 m2 a day for 3 days, grade 2b, 83 children, stricture 14.3% against 45% on barium: abstract of Usta 2014 (PubMed 24864182). Dexamethasone at that dose is a misprint in the guideline; the note's warning stands.
- Confirmed: battery steps, 15 minutes and 2 hours, stomach rules: PMC13539702. Supreme Court order of 18 July 2013 on acid sale: published judgment listed at clpr.org.in, and news reports.
- Added: Zargar table (`b-oer-zargar`), trial result in `b-oer-steroid`.
- Corrected: the midgut question cited an endoscopy guideline; now the book by title.
- UNCHECKED (standard teaching): muscle types and narrow points; embryology weeks; lactase near term; triple A syndrome; bleach 3 to 6%; paraoesophageal film sign; stricture risk by grade in words; contrast swallow at about 3 weeks; review visit without symptoms.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-hiatus-hernia-contrast | https://pmc-oa-opendata.s3.amazonaws.com/PMC13264595.1/383_2026_6480_Fig2_HTML.webp | Contrast study of a large mixed (type III) hiatus hernia in a child (Fig. 2) | X-ray: Pediatr Surg Int 2026;42(1):252, CC BY 4.0, via PMC | 5b48098571734b541128cfd948bb93b1eddbd7f89bc072ee0971d46dd02e1fac | after `b-oer-hiatus`: Stomach above the diaphragm |
| paed-zargar-endoscopy | https://pmc-oa-opendata.s3.amazonaws.com/PMC13261175.1/fphys-17-1807937-g002.webp | Endoscopy: Zargar grades 0 to IIIb in children after corrosive ingestion (Figure 2) | Endoscopy: Front Physiol 2026;17:1807937, CC BY 4.0, via PMC | 3b06c8049069999d74b6210886d58e1a06943834421e363c946033c1a6ac1c63 | after `b-oer-zargar`: Each grade beside its picture |
| paed-button-battery-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC12731419.1/children-12-01678-g003.jpg | Chest X-rays, front and side, of a button battery in the upper oesophagus (Figure 3) | X-ray: Children (Basel) 2025;12(12):1678, CC BY 4.0, via PMC | c31af83f9db938c9dc0198f3de4c4d9d23af76c461a113694e1c87ff8985aab7 | after `b-oer-battery`: Battery, not coin |
