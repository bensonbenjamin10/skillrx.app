# Media plan: back-scoliosis-kyphosis-listhesis

- `h-scd-look`: image `b-scd-cobbfilm`, Cobb angles drawn on thoracic and lumbar films.
- `h-scd-ais`: algorithm `b-scd-plan`; Lenke types are a table.
- `h-scd-young`: none. A table and short text sort the causes.
- `h-scd-kyph`: none. No clean open film of Scheuermann disease was found in the time allowed.
- `h-scd-slip`: image `b-scd-slipmri`, L5 slipped on S1.

No active lesson: the algorithm carries the decision.

## Coverage map

- Terms, examination, causes, Cobb, Risser, MRI triggers -> `h-scd-look`
- Natural history, bracing, Lenke, fusion steps, lost cord signal, complications, tethering -> `h-scd-ais`
- Early onset, congenital, neuromuscular, neurofibromatosis -> `h-scd-young`
- Postural, Scheuermann, congenital, angular kyphosis -> `h-scd-kyph`
- Pars defect, Wiltse, Meyerding, pelvic incidence, surgery, degenerative slip -> `h-scd-slip`
- Left out: tranexamic acid dose for spine surgery (only a pointer to the unit's protocol), infection and paralysis rates (no source read), adult deformity surgery.

## Verify

Checked 25 Dec 2026:
- Brace 25 to 40 degrees, Risser 0 to 3, 18 hours: PMC6790111; repo note spinedis-back-pain-disc-deformity (BrAIST 72% and 48%).
- 68% progression, 20 to 29 degrees, Risser 0 to 1 (Lonstein and Carlson): PMC13322468.
- After growth: thoracic over 50, lumbar over 30, 0.5 to 1 degree a year: PMC13073979.
- Lenke structural criteria (25 degrees, kyphosis 20 degrees): PMC13820761. Scoliometer 5 or 7: PMC13747949.
- Mehta difference 20 degrees; T1 to T12 18 and 22 cm, 45% capacity; growth surgery beyond 50 degrees: PMC5994631. Casting best before 18 months: PMC13525098.
- Congenital: bar with opposite hemivertebra over 10 degrees a year: PMC2856388; renal ultrasound, echocardiography, MRI, tether first: PMC9142820, PMC12653983.
- Tethering, 16% unplanned reoperation after more than 3 years: PMC11645900.
- Mean pressure above 80 to 85 mmHg in published signal-loss checklists: PMC10964892.
- Scheuermann: 5 degrees in three, PMC13286960; surgery over 70 to 75, PMC8405265, PMC13680957; brace 60 to 80 or earlier, PMC9780615.
- Pars defect 3 to 6%: PMC13805160. Pelvic incidence 60 degrees: PMC13607587.
- Pars rest 3 months, slip over 50%, NORDSTEN, films every 4 to 6 months, fusion from 45 to 50: repo note.
- Standard teaching: Lenke types and modifiers, Risser stages, Wiltse, Meyerding, approach steps, 5 degree Cobb error, normal kyphosis 20 to 40, brace apex T7.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| scoliosis-cobb-angles-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC12269717.1/cureus-0017-00000086210-i01.jpg | X-rays: Cobb angles in thoracic and lumbar scoliosis (Figure 1) | Radiographs: Cureus 2025;17(6):e86210, CC BY 4.0, via PMC | 6218283ac6ae0ce81f2ad28b59847bad48c2a5b66fe0aa70cb1a9090fbdbfca0 |
| spondylolisthesis-l5-s1-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13242273.1/cureus-0018-00000108446-i01.jpg | Sagittal MRI: spondylolisthesis of L5 on S1 (Figure 1) | MRI: Cureus 2026;18(5):e108446, CC BY 4.0, via PMC | d51369f71765f1437ca018f011dfb4bab6881e2becf3b8698ea191b59df6ea91 |

### Review

Independent review, 25 Dec 2026 (claude-opus-5-6). Whole note, every question, card and table read.

- Confirmed in the source: brace range (PMC6790111); 68% (PMC13322468); worsening after growth (PMC13073979); Lenke criteria (PMC13820761); chest height and 45% (PMC5994631); casting before 18 months (PMC13525098); bar with hemivertebra (PMC2856388); tethering 16% (PMC11645900); pressure above 80 to 85 mmHg (PMC10964892); Scheuermann brace and surgery (PMC9780615, PMC8405265); pars 3 to 6% (PMC13805160).
- Corrected: the plan had no branch for 41 to 44 degrees; it now runs 25 to 45, then 45 to 50 or more. Alt text of the slip MRI (the white line lies on the S1 end plate) and the grade (35%, from the report). "Nearly all at L5" is now "most".
- Added: infantile and juvenile age groups.
- Pictures: both downloaded, sha256 match, no names, CC BY 4.0 in the article text.
- Removed: nothing.
- UNCHECKED: Lenke fusion table and modifiers, Wiltse, Risser, normal kyphosis range, brace apex T7, age groups (standard teaching).
