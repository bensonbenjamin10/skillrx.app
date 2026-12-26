# Media plan: orthopaedic operations, implants and safety

- `h-opx-ready`: algorithm `b-opx-readyalg`.
- `h-opx-theatre`: photograph `b-opx-fingerimg` (finger tourniquet with a clamp), after `b-opx-cuffharm`.
- `h-opx-material`: none. Materials and grafts compare as tables; see Drawings wanted.
- `h-opx-osteo`: picture `b-opx-ilzimg`.
- `h-opx-replace`: pictures `b-opx-lysisimg` (wear and osteolysis on film) and `b-opx-pseudoimg` (pseudotumour on MRI).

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

### Second pass, builder A, 26 Dec 2026

Points a beginner needs, added: introduction; templating explained; reason for each risk to correct; putting on a tourniquet step by step; finger tourniquet; why each position hurts a nerve; iliac crest harvest as steps; what a CORA is; why 1 mm a day; the first evening round; short forms spelled out.

Sources opened for this pass:
- Tourniquet: under 2 hours, then at least 30 minutes of reperfusion; warn the anaesthetist; clamp on a finger tourniquet; radial nerve most affected: PMC12307036.
- Arm under 90 degrees of abduction, no backward drop: PMC13609988, PMC13005168. Perineal post and pudendal nerve: PMC13399751, PMC13009543.
- Front crest: 3 cm behind the anterior superior spine keeps about 2.4 times the strength of 1.5 cm: PMC13231067. Back crest: cluneal nerves cross 4.5 to 7.3 cm from the posterior superior spine, see the review below for the published limit: PMC4299373, PMC4644311.
- Nail stiffness, fourth power of the radius: PMC8846389, PMC3627449. Bending stiffness, cube of thickness: general plate mechanics, PMC13745808 (not an orthopaedic paper).
- Titanium notch sensitivity: PMC11049007. Cement as grout, stronger in compression; fibrous tissue with too much movement: PMC2892068.
- Graft properties: PMC13117522, PMC12775640, PMC13255119. CORA: PMC12742510, PMC12109620, PMC12920167. Opening wedge keeps length: PMC12831064.
- Pin site infection grades and oral antibiotic: PMC13481575. WHO pauses: PMC13354385.
- Still standard teaching: nerve at risk for each approach, mixed-metal corrosion, dome osteotomy, sciatic notch and superior gluteal artery, locking hole not to be bent.
- No reviewed dose, limit or answer key was changed.

### Review, second pass

Reviewer (not the builder), 26 Dec 2026.

- Tourniquet: under 120 minutes is BOAST (PMC11872162). "At most 2 hours, then at least 30 minutes of reperfusion" is in the protocol of PMC12307036, which also reports fewer nerve problems with more than 30 minutes of release when the total time passed 180 minutes. It is not a BOAST rule, so the table caption now says which limits are BOAST. Added: systolic plus 50 to 100 mmHg under 16 years (PMC11872162).
- Iliac crest, front: at least 3 cm confirmed (PMC13231067, PMC12800990, PMC13839705).
- Iliac crest, back: "within about 4 cm" REMOVED. No source states it; the builder had inferred it. The published advice is within 8 cm of the posterior superior spine (Kurz, cited in PMC4365636). One branch is described 4.5 cm from it (PMC4299373), so the note adds "keep the cut short and close to the spine".
- Cement syndrome grade 1: "moderate fall in saturation" now reads "below 94%" (PMC12674061, PMC12018635).
- Corrected: strain is the change in length as a share of the original length. The wear picture shows a bipolar hemiarthroplasty (PMC13810115), and the caption now says so.
- Also opened: arm position (PMC13609988), pudendal nerve (PMC13399751), pin site antibiotic (PMC13481575), opening wedge (PMC12831064).
- Trimmed for repetition only. No dose, answer key or id changed.
- Pictures: all four downloaded and looked at; sha256, size and CC BY 4.0 match; no face or name.
- Concepts: "Ilizarov" alone taken out of the match list, because it can also mean the frame.
- UNCHECKED, not care: mixed-metal corrosion, dome osteotomy.

## Drawings wanted

- After `b-opx-cuffhow`: thigh cuff in place: smooth padding, wide cuff high on the limb, tube away from the wound, sealed lower edge.
- After `b-opx-osteotomy`: a bent tibia with both axes and the CORA; cut and hinge at the CORA (straight); cut away from it (straight but shifted). The open figure (PMC12920167, Figure 2) is only 602 px wide.
- After `b-opx-gap`: the two stages of the induced membrane: cement in the gap; membrane opened and packed with graft.

## Pictures to import

| Library id | S3 file | WxH | Title | Credit | Licence | From | retrievedAt | sha256 |
|---|---|---|---|---|---|---|---|---|
| ilizarov-bone-transport-serial | https://pmc-oa-opendata.s3.amazonaws.com/PMC13471246.1/12891_2026_10049_Fig3_HTML.jpg | 1489x1895 | Bone transport with a circular frame: serial films and photographs (Figure 3) | Photo and X-ray: BMC Musculoskelet Disord 2026;27:689, CC BY 4.0, via PMC | cc-by-4.0 | https://pmc.ncbi.nlm.nih.gov/articles/PMC13471246/ | 2026-12-25 | 68e00664fb23291bd6b87854fb34da3ec3fcdf0a60ec52bcf9380b917177c156 |
| opx-finger-tourniquet-clamp | https://pmc-oa-opendata.s3.amazonaws.com/PMC12307036.1/10-1055-s-0045-1809689-i2400349en-1.jpg | 800x450 | Finger tourniquet with and without a clamp to prevent it being forgotten (Figure 1) | Photo: Rev Bras Ortop (Sao Paulo) 2025;60(3):s00451809689, CC BY 4.0, via PMC | cc-by-4.0 | https://pmc.ncbi.nlm.nih.gov/articles/PMC12307036/ | 2026-12-26 | 7ba469f476524915f0bcde591ba1cac8c538a4a9df492d80109b825804d50e2a |
| opx-hip-wear-osteolysis-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13810115.1/cureus-0018-00000118660-i01.webp | 1600x1145 | Hip radiographs: eccentric head from polyethylene wear, with osteolysis round the stem (Figure 1) | Radiographs: Cureus 2026;18(10):e118660, CC BY 4.0, via PMC | cc-by-4.0 | https://pmc.ncbi.nlm.nih.gov/articles/PMC13810115/ | 2026-12-26 | 01d73418a20f467e2854b1b1abc4576d5a07df32d9f6f400ba5ca836ff4dc325 |
| opx-hip-pseudotumour-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13325570.1/42836_2026_408_Fig5_HTML.jpg | 709x389 | Metal-artefact-reduction MRI: cystic pseudotumour beside a hip replacement (Figure 5) | MRI: Arthroplasty 2026;8:48, CC BY 4.0, via PMC | cc-by-4.0 | https://pmc.ncbi.nlm.nih.gov/articles/PMC13325570/ | 2026-12-26 | c55418370e30e35410dfe19c7884d7b091e320b66787fdc3eb7cba357fed2cc4 |
