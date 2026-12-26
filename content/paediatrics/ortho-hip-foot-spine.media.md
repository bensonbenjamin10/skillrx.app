# Media plan: The limping child, crooked legs and a bent back

- `h-ohf-look`: none. Normal shapes by age and leg length are tables; no pictures in this set.
- `h-ohf-hip`: none. Limp is one algorithm, and the hip diseases are tables.
- `h-ohf-foot`: none. Foot and knee problems are tables, and Ponseti treatment is a list.
- `h-ohf-spine`: none. Curves, back pain and neck tilt are tables, with one case.

## Coverage map

- Growth and development (713): `b-ohf-grow`, `b-ohf-legs`
- Evaluation of the child (714): `b-ohf-exam`, `b-ohf-ages`, `b-ohf-steps`
- Foot and toes (715): `b-ohf-feet`, `b-ohf-pons`, `b-ohf-older`
- Torsional and angular deformities (716): `b-ohf-legs`, `b-ohf-blount`, `b-ohf-shoes`
- Leg-length discrepancy (717): `b-ohf-lld`
- The knee (718): `b-ohf-older` (Osgood-Schlatter, patella, discoid meniscus, popliteal cyst)
- The hip (719): `b-ohf-syn`, `b-ohf-ddh`, `b-ohf-ddhrx`, `b-ohf-perscfe`, `b-ohf-knee`
- The spine (720): `b-ohf-scol`, `b-ohf-red`, `b-ohf-back`, `b-ohf-case`
- The neck (721): `b-ohf-neck`
- The upper limb (722): `b-ohf-arm`
- Arthrogryposis (723): `b-ohf-amc`
- Left to other notes: septic arthritis, bone infection and the Kocher chances (staph-strep-skin-bone); growing pains (jia-sle-jdm); rickets doses (rickets-vitamin-d); pulled elbow and fractures (ortho-fracture-sport); bone dysplasias (dysplasia-oi-marfan); bone tumours (solid-wilms-neuroblastoma-rb); hips in cerebral palsy (neuro-cp-motor-delay)
- Left out: surgical technique; rare toe deformities

## Verify

Confirmed while building:
- DDH: Indian consensus read (Indian Pediatr, Aug 2022, indianpediatrics.net/aug2022/626.pdf): visits at birth, 6, 10, 14 weeks, 6, 9, 12, 15, 18 months; Barlow alone under 6 weeks gets ultrasound at 6 weeks; imaging by age when there is a risk factor. Agrees with the surgery note.
- Clubfoot and flat foot: IAP STG 2022 read (start at 1 to 3 weeks, 5 to 8 casts, tenotomy about 90%, brace 23 hours for 3 months then to 4 or 5 years, relapse 6% and up to 80%, 80% idiopathic). The surgery note says usually 5 to 7 casts.
- Bow legs to 2 years, knock knees 3 to 6 and gone by 7 to 8, Blount beyond 2 to 3 years, metatarsus adductus beyond 1 year (PMC13515473).
- Scoliosis: brace while growing, surgery above 50 degrees (PMC13352878); more hours, better control, also above 18 hours (PMC13136906). Limits of 25 to 40 and 45 to 50 agree with `b-lngr-types`. No SOSORT edition later than 2016 was found.
- Slipped epiphysis: second side in 20 to 40% (PMC12515090; 17% in PMC12266525); dead head after unstable slip 21 to 33% with pinning (PMC12709695).
- Spondylolysis in 14 to 47% of teenage athletes with back pain; early training does not harm healing (PMC13145073).
- Toddler disc infection: refusal to walk or sit commoner than back pain, Kingella at 6 to 48 months (PMC13817709). Muscular torticollis: 5 to 10% need release (PMC12897582). Syndactyly at 6 to 18 months (PMC13291708). Trigger thumb: half or more improve (PMC12269978, PMC13763974). Sever disease 8 to 15 years (PMC12468378). Scheuermann: 5 degrees in three vertebrae (PMC12194637).
- Cefazolin 50 mg/kg 8-hourly, at most 2 g, from DOSES.md.
- Clubfoot and hip dysplasia on the RBSK list of birth defects: MoHFW text of 2017 read. RBSK 2.0 (2026) list not re-read for this line.

Reviewer (26 Dec 2026):
- Confirmed: leg length under 2 cm observe or lift, 2 to 5 cm close the plate (PMC12708432, PMC12129924), lengthening above about 4 to 5 cm (PMC13436197). DDH visits, tests and imaging ages (Indian consensus 2022). C1 to C2 slip: collar under 1 week, traction if longer or very painful (PMC12646854). Stiff forefoot casts work best before about 9 months (PMC8790814). Coalition shows at 8 to 16 years (PMC12546232). Bone doses agree with staph-strep-skin-bone.
- Corrected: disc infection case now adds vancomycin 15 mg/kg 6-hourly, at most 1 g a dose, when very ill or MRSA is likely, and 4 to 6 weeks in all (as in staph-strep-skin-bone).
- Added: Blount disease (angle 16 degrees or more, 9 or less normal, brace to 3 years: PMC8303124); femoral nerve palsy in the harness (PMC6090187); Herring group C in Perthes disease (PMC13700256); Cobb angle and Risser 0 to 2 (PMC13695457).
- UNCHECKED, standard teaching: Blount operation by about 4 years; Pavlik review every 1 to 2 weeks and stop at 3 to 4 weeks (agrees with the surgery note); ankle gap of 8 to 10 cm; Kohler disease 4 to 7 years; growth ends at 14 and 16 years; trigger thumb release after 2 to 3 years; left curve and boy as reasons for MRI. Ibuprofen at most 400 mg a dose agrees with DOSES.md.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-ddh-graf-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC13144667.1/cureus-0018-00000106492-i02.jpg | Graf hip ultrasound in a 2-month-old: dislocated right hip, normal left hip (Figure 2) | Ultrasound: Cureus 2026;18(4):e106492, CC BY 4.0, via PMC | 9b460de828c78322e4f0f2bea7d5f3560a430f106517207e2ecf7d7d240bb9e1 | after `b-ohf-ddh`: Lets the reader see a dislocated and a normal hip together |
| paed-perthes-left-hip | https://pmc-oa-opendata.s3.amazonaws.com/PMC10250837.1/cureus-0015-00000038808-i01.jpg | Perthes disease of the left hip in a 3-year-old, front and frog-leg views (Figure 1) | Radiographs: Cureus 2023;15(5):e38808, CC BY 4.0, via PMC | b500d6ff32c7ce935dee8e22b2284c2b8a2e60bf08b381c0fd97042c322263a9 | after `b-ohf-perscfe`: The flat head, compared with the other side |
| paed-scfe-klein-line | in library | Pelvic radiographs: signs of a slipped left capital femoral epiphysis (Figure 1) | Radiographs: Cureus 2020;12(4):e7718, CC BY 3.0, via PMC | 2cca1a944533028fc7047057acf3ab95e00d85132b8b75a9d4cd0dd1530282b2 | after `b-ohf-knee`: The slip that a knee film misses |
| paed-clubfoot-newborn | https://pmc-oa-opendata.s3.amazonaws.com/PMC13207745.1/jcm-15-03924-g001.jpg | Clubfoot on both sides in a newborn (Figure 1) | Photo: J Clin Med 2026;15(10):3924, CC BY 4.0, via PMC | c10df7c25417448d34dc04a7afb71d9fa93320e05b37a4c9703558276e4c29fd | after `b-ohf-feet`: The four parts of the deformity in one picture |
