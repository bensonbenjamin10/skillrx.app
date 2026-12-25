# Media plan: small bowel surgery (ch. 74, also covers 73, order 1)

- `h-sb-isch`: `b-sb-sma-image` (CT angiogram, blocked superior mesenteric artery).
- `h-sb-fist`: active lesson `b-sb-lesson` (leak on day 7 to repair at 6 months). No picture: wound photographs teach little here.
- `h-sb-perf`: `b-sb-typh-image` (laparoscopic view of a typhoid perforation). Meckel's: the open picture found carried instrument names on the screen, so it was rejected.
- `h-sb-tum`: none. The operation by tumour is a table.
- `h-sb-short`: none. Lengths and criteria are text.

## Coverage map
- Mesenteric ischaemia, acute and chronic, embolectomy, second look: `h-sb-isch`
- Enterocutaneous and enteroatmospheric fistula, SNAP, definitive operation: `h-sb-fist`
- Typhoid and tuberculous perforation, Meckel's: `h-sb-perf`
- Adenocarcinoma, neuroendocrine tumour, GIST, lymphoma, secondaries, benign: `h-sb-tum`
- Short bowel, overgrowth, jejunal diverticula, radiation enteritis, functional disorders (chapter 73): `h-sb-short`
- Left out: obstruction and strangulation, ischaemia in brief (bowel obstruction note); Crohn's disease and ileocaecal tuberculosis (inflammatory bowel disease note); electrolyte content of losses, refeeding (fluids and feeding note); gastric GIST (gastric cancer note); full drug ladders for irritable bowel syndrome (medical notes).

## Verify
Confirmed by the builder in open-access papers (Europe PMC, 25 Dec 2026):
- Papaverine 30 to 60 mg/h; second look 24 to 48 h (PMC12233094, PMC5545843).
- Fistula output bands (PMC11421878, PMC13304821); spontaneous closure 34.6% (PMC13581440); recurrence 11% (PMC13766643); definitive surgery 6 to 12 months (PMC13304821); octreotide 100 micrograms three times a day (PMC13479899).
- Meckel's lifetime risk 4 to 6%, falls with age (PMC13611766, PMC12058204).
- Typhoid repair against ileostomy, pooled (PMC12433286); mortality 11.2% in Niger (PMC13799210).
- GIST 5 to 10 cm, few mitoses: 3.6% stomach, 24% small bowel (PMC13053826).
- Teduglutide 0.05 mg/kg a day (PMC12908305). BALLAD still running (PMC13591055).

Checked by the reviewer (Claude, 25 Dec 2026):
- Mayo features (male, under 50 years, over 2 cm, abnormal tissue): confirmed (PMC12058204, PMC13611766); the fourth was added.
- At least 8 nodes in small bowel adenocarcinoma (NCCN): confirmed (PMC13485537).
- AJCC 8 jejunal and ileal neuroendocrine N2, 12 or more nodes or a mesenteric mass over 2 cm: confirmed (PMC10761444, PMC13662501).
- Fistula, when not to operate: CORRECTED from "10 days to 3 months" to "10 days to 6 weeks". Mortality 13% within 10 days, 21% at 11 to 42 days, 11% later; wait at least 6 weeks, better 3 to 6 months (PMC10932196), many centres 6 to 12 (PMC13304821).
- Spontaneous closure: CORRECTED from 6 to 8 weeks to 4 to 8 weeks after sepsis settles; 90% in the first month, few after the second (PMC13304821, PMC10932196).
- Early surgery for generalised peritonitis, dead bowel or undrainable pus: added as the exception to "do not reopen"; standard teaching.
- Causes of ischaemia: embolus 40 to 50%, thrombosis 15 to 25%, venous 5 to 15%: confirmed (PMC12442512, PMC12205474).
- Short bowel lengths: about 100 cm and 65 cm (PMC11614447); 50 to 60 cm kept to match the fluids and feeding note.
- Ileostomy against repair in typhoid: confirmed (PMC12433286).
- Typhoid: "notifiable" softened to reporting under IDSP, as in the medical typhoid note.
- Pictures: both downloaded, hashes and sizes match, licence CC BY, show what the captions say, no name or maker.
- Duodenum about 60% of small bowel adenocarcinoma: confirmed (PMC8870676).
- UNCHECKED: chronic radiation enteritis (added), no open source found for its operative advice; wall death in 6 to 12 hours and death in about half in arterial ischaemia; ESVS 2025 wording on lactate; Rome IV wording; 2025 national advice on ciprofloxacin and the NSSEFI figures (both match the medical notes); PDGFRA D842V resistance (added, well established).

- Fact check 25 Dec 2026: confirmed 2025 national advice on ciprofloxacin: "Empirical use of fluoroquinolones should be avoided" in enteric fever (NCDC guideline 2025 https://ncdc.mohfw.gov.in/wp-content/uploads/2025/08/NTG-Version-31st-July-final.pdf); softened wall death in 6 to 12 hours: "the full wall in about 6 to 12" -> "the full wall can follow from about 6". Necrosis can start at 6 hours; no source seen for 12 (MSD Manual https://www.msdmanuals.com/professional/gastrointestinal-disorders/acute-abdomen-and-surgical-gastroenterology/acute-mesenteric-ischemia; PMC12233094).

- Book check 26 Dec 2026 (Bailey & Love 28e ch 74, pp 1306-1317; ch 73, pp 1288-1305): confirmed full-thickness death from about 6 hours, high output over 500 mL, SNAP, no early repair, Meckel's rule, typhoid and tuberculous ulcer direction, Rome IV wording, mesenteric angina; corrected the ileocaecal valve in short bowel (kept ileum and right colon matter, not the valve); added when not to join a fistula, do not bury a Meckel's, 5 cm margins in adenocarcinoma, neuroendocrine tumours multiple in up to a third, late CT gas, transanal irrigation; book differs on typhoid drugs (chloramphenicol), short bowel lengths and overgrowth antibiotics, note kept. Still open: operative advice in radiation enteritis, death in about half, PDGFRA D842V (not in these chapters).

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| sma-embolus-cta | https://pmc-oa-opendata.s3.amazonaws.com/PMC13771892.1/cureus-0018-00000119699-i03.webp | CT angiogram: embolic occlusion of the superior mesenteric artery (Figure 3) | CT: Cureus 2026;18(11):e119699, CC BY 4.0, via PMC | 3982b36350d0b7615f214549eab55cbb2fe7cfbf8f36a3b15166c195d6d197bb |
| typhoid-ileal-perforation | https://pmc-oa-opendata.s3.amazonaws.com/PMC13371964.1/rjag557f3.jpg | Laparoscopic view of a single perforation of the distal ileum in typhoid fever (Figure 3) | Photo: J Surg Case Rep 2026;2026(7):rjag557, CC BY 4.0, via PMC | 46fb4b76fdc8ccd0cd38d40d94c88037d3f11b6cd158bdf04240e4ca7e27859c |

`license_code` "CC BY" in the PMC open-data JSON for both. Looked at by eye: no name, face or maker. The first is a webp file. The typhoid picture is already in the library from the medical typhoid note (same file, title and credit): reuse the entry, do not import it twice.
