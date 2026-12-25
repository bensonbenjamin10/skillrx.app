# Media plan: cerebral palsy, polio, spina bifida, muscular dystrophy, tendon transfer

- `h-nmd-cp`: none. Patterns and levels are tables.
- `h-nmd-hip`: picture `b-nmd-mp`, how to measure migration percentage.
- `h-nmd-tone`: none. Operations are a table.
- `h-nmd-lmn`: none. Deformities are a table and transfer rules a list.
- `h-nmd-sbd`: none. Motor levels are a table.

No algorithm: the hip surveillance and hip surgery tables carry the decisions.

## Coverage map

- Types, GMFCS, examination, gait patterns, apparent equinus: `h-nmd-cp`
- Hip displacement, surveillance, hip surgery, scoliosis: `h-nmd-hip`
- Botulinum, baclofen, rhizotomy, multilevel surgery, arm: `h-nmd-tone`
- Polio deformities, tendon transfer rules and examples: `h-nmd-lmn`
- Spina bifida levels and rules, prevention, dystrophies, Duchenne spine and anaesthesia, India: `h-nmd-sbd`
- Left out: steroid doses and gene drugs in Duchenne (medical notes), shunt surgery, limb lengthening technique.

## Verify

Checked while building:

- Hip surveillance: refer at migration over 30% or abduction under 30 degrees: AACPDM care pathway page. Film schedule: British Columbia consensus 2018 PDF (childhealthbc.ca), quick guide read as a picture. Rise over 10% a year: PMC10795071. Risk about 90% at level V: PMC12581256.
- Reconstruction above about 40%: PMC11062292. Multilevel surgery at 8 to 11 years: PMC13391973.
- Botulinum doses: FACTS.md. Baclofen withdrawal: PMC13548089. Rhizotomy selection: PMC13125063, PMC6169562 (no age limit given in the note: not confirmed).
- Neuromuscular curve above 40 degrees: PMC13617150. Spinal muscular atrophy 40 to 50 degrees: PMC12809524.
- Duchenne: refer at 20 degrees PMC12088117; fusion above 20 degrees before puberty without steroids PMC11239163; vital capacity below 30 to 35% PMC13026293, PMC11239163; no suxamethonium or volatile agents PMC13541373 and repo myo-dystrophies; fat embolism PMC13453301.
- Folic acid 0.4 mg and 4 to 5 mg: PMC12943769. MOMS: PMC13731810. Latex: PMC12651915. Tethered cord signs: PMC13844992.
- India polio-free March 2014: repo entero-polio-hfmd.
- Standard teaching, not opened: gait classifications, tendon transfer rules, polio operations, spina bifida motor levels, RBSK, disability Act and Niramaya cover.
- Left without a number for want of a source: how long to wait after polio before transfer; age for triple arthrodesis; how long botulinum lasts.

### Review

Reviewer, 25 Dec 2026:

- Confirmed by opening the source: British Columbia quick guide 2018, every cell of the film schedule; AACPDM pathway (30%, 30 degrees, maturity, scoliosis); reconstruction over 40% (PMC13026989, PMC11062292); multilevel surgery at 8 to 11 years (PMC13391973); baclofen withdrawal; Duchenne curve and vital capacity (PMC11239163, PMC12088117, PMC13026293); spinal muscular atrophy 40 to 50 degrees; folic acid; MOMS. Botulinum matches FACTS.md.
- Added: modified Ashworth scale; rhizotomy usually at 4 to 7 years, GMFCS II or III (PMC13125063); puberty stated in `q-nmd-dmd`, because the rule in the note depends on it.
- Removed: nothing.
- Picture: downloaded and looked at; sha256, 25% on the marked side and CC BY 4.0 match.
- UNCHECKED: gait classifications, polio operations, spina bifida motor levels, transfer rules, Indian scheme names (standard teaching). No waiting time after polio and no age for triple arthrodesis are given: no source found on a second search.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| cp-hip-migration-percentage-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13026989.1/jcm-15-02259-g001.jpg | Pelvic radiograph: how to measure migration percentage in cerebral palsy (Figure 1) | Radiograph: J Clin Med 2026;15(6):2259, CC BY 4.0, via PMC | d51868398a6ec10b4b0e0452b7e92cf31f92e98be98af7d69aff607f77da43e8 |
