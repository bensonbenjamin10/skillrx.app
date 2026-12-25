# Media plan: orthopaedic operations, implants and safety

- `h-opx-ready`: algorithm `b-opx-readyalg`.
- `h-opx-theatre`: none. Cuff limits are a table.
- `h-opx-material`: none. Materials and grafts compare as tables.
- `h-opx-osteo`: picture `b-opx-ilzimg`.
- `h-opx-replace`: none. The search for an osteolysis film timed out within the picture limit.

## Coverage map

- Planning, risks to correct, antibiotics, clots, blood: `h-opx-ready`
- Checks, positioning, tourniquet, approach: `h-opx-theatre`
- Mechanics, metals, plastics, grafts, Masquelet: `h-opx-material`
- Osteotomy, Ilizarov, fusion positions: `h-opx-osteo`
- Cement, bearings, metal ions, cement syndrome, complications, India: `h-opx-replace`
- Left out: plates, nails and external fixators in detail (fracture fixation note); hip and knee replacement in detail; infected replacement.

## Verify

Builder, 25 Dec 2026:

- Cefazolin, clindamycin, vancomycin, tranexamic acid, clot prophylaxis, PREVENT CLOT, 3 months after a steroid injection: FACTS.md, same values. Repeat above 1500 mL, stop by 24 hours, skin, hair, temperature: content/surgery/surginf-ssi-necrotising-sepsis.json.
- HbA1c 7.5 to 8% (International Consensus Meeting): PMC12565546, PMC12908745. Smoking 4 weeks: PMC12895171.
- Cuff pressures and under 120 minutes: BOAST limits as tabulated in PMC11872162.
- Stiffness values: PMC13608771, PMC12937634.
- Masquelet 6 to 8 weeks: PMC13796347, PMC13374313 (4 to 8 in PMC13141035).
- Ilizarov 5 to 7 days, 1 mm in four steps, consolidation twice the distraction, about 30 days per cm: PMC13054848, PMC13249585.
- Fusion: shoulder PMC11355288, hip PMC10745000, ankle PMC11305085.
- Modern cementing: PMC13834720. Fewer fractures round a cemented stem: content/surgery/hipdis-fracture-arthritis-necrosis.json (WHiTE 5).
- Cement syndrome grades: PMC13792329, PMC13585320, PMC9696240, PMC12880159.
- Metal ions 7 ppb, 2 to 7 elsewhere: PMC9047081, PMC8023891.
- 7 Gy or a short NSAID course: PMC12339630, PMC11810696.
- ASR hip, about 4,700 operations, untraced patients, Medical Devices Rules: PMC11686521. NPPA cap: content/surgery/kneedis-ligament-meniscus-arthritis.json.
- Standard teaching, from memory: stress, strain, thickness cubed and radius to the fourth, graft properties, CORA, bearing failure, positioning injuries, crest harvest.
- Left out for want of a source: tourniquet rest interval, knee fusion angles, a distance from the iliac spine for harvest.

### Review

Reviewer, 25 Dec 2026:

- Confirmed by opening the source: BOAST tourniquet limits and under 120 minutes (tabulated in PMC11872162), which sources the time limit in FACTS.md; HbA1c (PMC12565546); smoking (PMC12895171); stiffness (PMC13608771); Masquelet (PMC13796347); Ilizarov latency (PMC13054848); hip and ankle fusion (PMC10745000, PMC11305085); cement syndrome grades (PMC9696240); 7 ppb (PMC9047081); single 7 Gy (PMC12339630); ASR hip in India (PMC11686521); knee price cap still renewed (Medical Dialogues, 2026). Antibiotic, clot and tranexamic acid values match FACTS.md.
- Corrected: frame time is 30 to 50 days per centimetre, with consolidation twice the distraction time (PMC13507790); it said "a month or more".
- Added: sharps injury and HIV prophylaxis within 2 and 72 hours (repo hiv-prevention).
- Removed: nothing.
- Picture: downloaded and looked at; sha256 and CC BY 4.0 match. The paper's legend swaps E and F; our caption follows the picture.
- UNCHECKED: plate and nail stiffness rules, graft properties, CORA, crest harvest, positioning injuries (standard teaching).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| ilizarov-bone-transport-serial | https://pmc-oa-opendata.s3.amazonaws.com/PMC13471246.1/12891_2026_10049_Fig3_HTML.jpg | Bone transport with a circular frame: serial films and photographs (Figure 3) | Photo and X-ray: BMC Musculoskelet Disord 2026;27:689, CC BY 4.0, via PMC | 68e00664fb23291bd6b87854fb34da3ec3fcdf0a60ec52bcf9380b917177c156 |
