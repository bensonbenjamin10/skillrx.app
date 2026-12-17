# Media plan: Back and neck pain: red flags, sciatica, cauda equina and when to scan (Harrison's 21e ch. 17, pages 117-129)

Wave 3 light note. One picture, no video, no active lesson.

- `h-bp-sort`: none, why: red flags are taught by the table; a normal spine film teaches nothing.
- `h-bp-root`: `b-bp-disc-image`, sagittal T2 MRI of a large central L4-L5 disc causing cauda equina syndrome. It
  shows why a central disc compresses all the roots. A dermatome chart would be redrawn art; the root table does it.
- `h-bp-image`: none, why: the incidental-findings point is a number, not a picture.
- `h-bp-neck`: none, why: Pott spine MRI and CT are already in the cord and osteomyelitis notes.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| lumbar-disc-l45-cauda-equina | https://pmc-oa-opendata.s3.amazonaws.com/PMC7815462.1/gr1.jpg | Sagittal T2 MRI: large L4-L5 disc herniation causing cauda equina syndrome (Figure 1) | MRI: Int J Surg Case Rep 2021;79:119-22, CC BY 4.0, via PMC | af20f830e5c45ba4fb18830ec3083c036c32697ad0cbbebc605aa0bd85e27706 |

Licence checked in PMC7815462.1.json: `license_code` "CC BY". 752 x 464 px. No faces or brand names.

## Drafting notes (builder, 17 Dec 2026)

- Original writing from Harrison's 21e ch. 17 and the named guidelines.
- Not repeated, cross-referred by exact title: "Spinal cord syndromes and acute cord compression" (conus versus cauda
  equina, epidural abscess, malignant cord compression, Pott spine MRI and paraplegia); "Osteomyelitis: haematogenous,
  vertebral and diabetic foot" (pyogenic spondylodiscitis, IDSA biopsy rules); "Brucellosis: raw milk, undulant fever,
  spondylitis and doxycycline combinations"; "Peripheral artery disease: claudication, CLTI and acute limb ischaemia".
  Axial spondyloarthritis is named as a red-flag group only (its note: "Axial spondyloarthritis: recognise it early
  and treat it right").
- Tuning: 4 sections, 22 blocks, 5 questions (1, 2, 1, 1), 11 cards (3, 4, 2, 2), 1 picture, 0 lessons.
  Warm-up: `q-bp-flags`, `q-bp-root`.

## Verify

1. Proportions: about 90% non-specific; serious specific causes a few percent (some sources say under 1% cancer in
   primary care).
2. Root table: L4 (knee jerk, medial leg), L5 (EHL, dorsum of foot, no standard reflex), S1 (ankle jerk, lateral foot).
3. Straight-leg raise positive between about 30 and 70 degrees.
4. Most sciatica improves within 6 to 12 weeks.
5. ACP 2017 (Qaseem) and NICE NG59: no routine imaging for non-specific low back pain; NICE: do not offer paracetamol
   alone, gabapentinoids, benzodiazepines, or opioids for chronic pain; consider epidural steroid for acute severe
   sciatica.
6. Mathieson S et al. NEJM 2017;376:1111-20: pregabalin no better than placebo for sciatica.
7. Brinjikji W et al. AJNR 2015;36:811-6: disc bulge in about 30% at age 20 to over 80% at age 80 in asymptomatic
   people (wording "a third in their 20s, most in their 60s" to check).
8. Discectomy versus prolonged conservative care: faster relief, similar 1-2 year outcome (Peul, NEJM 2007).
9. C7 the commonest cervical radiculopathy, then C6.
10. India: ISLE / GBD India Lancet 2017 ranking of low back pain among leading causes of YLDs; Index-TB 2016 wording on
    spinal TB biopsy.

## Review (reviewer agent, 17 Dec 2026)

- Picture viewed (downloaded from S3, sha256 matches af20f830...e27706, 752 x 464). Three sagittal T2 images a-c, orange arrow at L4-L5 on b; alt and caption accurate. PMC7815462.1.json license_code "CC BY"; citation Int J Surg Case Rep 2021;79:119-22 matches the credit. Patient was an adolescent; caption does not claim otherwise. Only note using this sha256.
- 1-4, 9: standard teaching, consistent with Harrison's ch. 17; root table and SLR range accepted.
- 5. FIXED: ACP 2017 (Qaseem) covers treatment only; the no-routine-imaging advice is ACP high-value care (Chou R et al., Ann Intern Med 2011;154:181-9). NICE NG59 says no routine imaging in non-specialist settings and gives no 6-week figure. Block reworded; q-bp-image reference and source.guidelines corrected. NICE NG59 confirmed: no paracetamol alone; no gabapentinoids, other antiepileptics, oral steroids or benzodiazepines for sciatica; consider epidural local anaesthetic plus steroid in acute severe sciatica.
- 6, 7, 8: confirmed (Mathieson NEJM 2017;376:1111-20; Brinjikji AJNR 2015;36:811-6, bulge 30% at 20 to 84% at 80, degeneration 37% to 96%; Peul NEJM 2007).
- Cauda equina, FIXED against the GIRFT/BASS National Suspected CES Pathway (Feb 2023): MRI within 4 hours of request; bladder scan not to be used alone or as a discriminator (PVR over 200 mL makes CES about 20 times more likely; 60% of decompressed patients had PVR under 200 mL); DRE not required, record perianal sensation. Block now says this. Bilateral sciatica alone is an urgent (2-week) pathway in GIRFT; kept as a warning sign, emergency when combined with CES symptoms.
- FIXED q-bp-ces option D explanation, which said gabapentin was "fine for ordinary sciatica" (contradicted the block and NICE).
- 10. India: GBD India (Nations within a nation, Lancet 2017) kept; removed the unverified "ICMR Standard Treatment Workflow, Musculoskeletal TB" source and the unsourced two-wheeler causal claim.
- Consistent with cord-syndromes-compression (conus vs cauda equina) and osteomyelitis notes.
