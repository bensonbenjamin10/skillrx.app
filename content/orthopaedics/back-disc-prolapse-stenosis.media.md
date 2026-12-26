# Media plan: back-disc-prolapse-stenosis

- `h-bk-exam`: none. Tables and named tests.
- `h-bk-care`: none. A do and do-not table.
- `h-bk-disc`: picture `b-bk-resorbimg`, disc extrusion before and after spontaneous resorption, MRI.
- `h-bk-ces`: `b-bk-ces-image`, large central L4/5 prolapse (already in the library, same file as medicine/backpain-red-flags-sciatica); algorithm `b-bk-alg`.
- `h-bk-sten`: picture `b-bk-schizasimg`, Schizas grades A to D (with the Muhle scale beside it).

Drawings wanted:
- L4/5 seen from behind with the L4 exiting and L5 traversing roots, and a paracentral and a far lateral prolapse, after `b-bk-path`.
- Straight-leg raise and femoral stretch, hand positions, after `b-bk-tests` (no open photograph without a face or of enough quality was found).

No active lesson: the algorithm carries the decision.

## Coverage map

- Sorting, red and yellow flags, roots, Schober, straight-leg raise: `h-bk-exam`
- Mechanical and chronic pain, pain generators, Modic, Waddell: `h-bk-care`
- Disc prolapse, natural history, surgery and complications: `h-bk-disc`
- Cauda equina syndrome, conus: `h-bk-ces`
- Stenosis, claudication, NORDSTEN, India: `h-bk-sten`
- Second pass (26 Dec 2026): introduction, exiting and traversing roots, straight-leg raise as steps, reading the MRI, saddle and bladder examination as steps, evening round after surgery
- Left out: scoliosis, spondylolysis and slip, tuberculosis and discitis (the next two notes of the chapter), fragility fracture (osteoporosis note).

## Verify

- NICE NG59 advice, drugs, epidural, denervation 5 or more, no belts, traction, disc replacement: 2020 text read at spinedragon.com PDF (nice.org.uk refused the fetch).
- WHO 2023 list of interventions: PMC12982963.
- Pain-free disc findings, pregabalin trial: medicine/backpain-red-flags-sciatica.
- Shrinking 87.8%, 66.9%, 37.5%: PMC12554994 (cites Zou meta-analysis); PMC12890389 gives 93.0, 70.4, 52.5.
- Recurrence 5 to 11%: PMC13747712 (surgery note). Prophylaxis: FACTS.md.
- MRI within 4 hours, residual 200 and 600 mL, no rectal examination needed, retention within 24 hours of MRI: GIRFT pathway PDF (Feb 2023, spinal.co.uk). 24 to 48 hours: PMC13265969, PMC13646788. Rectal examination unreliable: PMC10943478.
- Antibiotics for Modic change and disc prolapse, no gain: PMC13824891 (reviews AIM and a 2026 trial).
- Canal 12 and 10 mm: PMC13214234. Schizas C and D: PMC12354802.
- Decompression alone at 5 years: PMC11304163 (BMJ 2024).
- India 90.2 million, women 2.2 times: PMC13893438.
- Standard teaching: roots, 30 to 70 degrees, Schober 5 cm, keep half the facet, steps of discectomy, conus and cauda table, Schizas wording, Modic types, Waddell three or more signs.
- Left out for want of a source: an hour limit for surgery in foot drop.

### Second pass, sources (builder, 26 Dec 2026)

- Straight-leg raise 30 to 70 degrees, below the knee: PMC7992338, PMC9638590. Sensitive (91%) not specific (26%); crossed test 29% and 88%: PMC10943478.
- Modified Schober 10 cm above, 5 cm below, normal 5 cm or more: PMC13450648, PMC13722355.
- Femoral stretch position: PMC13739689. L5 foot drop, inversion and hip abduction: PMC13591402.
- Modic types: PMC13348190. Waddell: PMC12348395; the count "three or more" could not be confirmed in an open source and came out ("several together").
- Exiting and traversing roots, foraminal and far lateral disc: PMC13559817.
- Resection of over half the facet may make the level unstable: PMC12690884.
- Two weeks of limits after microdiscectomy no better at one year: PMC13245925 (trial, 2026).
- Epidural haematoma, better if emptied within hours: PMC12975604.
- Conus T12 to L1, symmetrical, mixed signs: PMC10943478. Perianal pinprick and post-void scan: PMC12270189, PMC10943478, GIRFT pathway.
- Stenosis: about a third improve, a third are stable, a third worsen (mild to moderate): PMC12278609. Schizas wording: PMC13499192; "less likely to settle without surgery" for C and D had no open source and came out ("severe").
- Still standard teaching: root table, signal of a healthy and a dry disc, stage table wording.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| lumbar-disc-resorption-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13010770.1/neurosci-07-00030-g001.jpg | T2 MRI of a lumbar disc herniation before and after spontaneous resorption (Figure 1) | MRI: NeuroSci 2026;7(2):30, CC BY 4.0, via PMC | 75256aa41eb58865e3da860ea93c781c462d97261b904e2b14250b101d17b06e |
| spinal-stenosis-muhle-schizas-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13499192.1/gr1.webp | MRI grading of spinal stenosis: Muhle scale (cervical) and Schizas scale (lumbar) (Figure 1) | MRI: Brain Spine 2026;6:106279, CC BY 4.0, via PMC | fabe93b924db59633d695cf3ce747e388d91731e5f0f1fbbab14ffe1e8e629e9 |

Sizes: resorption 781x779, grading 1600x974 (webp). Both CC BY (S3 record), retrieved 2026-12-26. `b-bk-ces-image` reuses sha256 af20f830e5c45ba4fb18830ec3083c036c32697ad0cbbebc605aa0bd85e27706 with its first title and credit; nothing to import.

### Review

Independent review, 25 Dec 2026 (claude-opus-5-6). Whole note, every question, card and table read.

- Confirmed in the source: English pathway PDF opened (MRI within 4 hours, 200 and 600 mL, no rectal examination needed, retention within 24 hours of MRI, sciatica on both sides without other signs is an urgent referral, up to two weeks); 24 to 48 hours (PMC13646788, PMC13265969); disc shrinkage (PMC12554994); recurrence (PMC13747712); 12 and 10 mm (PMC13214234); NORDSTEN 5 years (PMC11304163); antibiotics no gain (PMC13824891); India 90.2 million (PMC13893438). FACTS.md values match.
- Corrected: warning table and algorithm disagreed on sciatica on both sides without saddle or bladder signs; both now follow the pathway.
- Added: route to a far lateral fragment (Wiltse).
- Schizas C and D: the source is a study of adults with achondroplasia; wording kept because it is general teaching.
- Removed: nothing.
- UNCHECKED: test angles, Schober, Schizas and Modic wording, Waddell count (standard teaching).
- Not opened again by the reviewer: NICE NG59 text (agrees with medicine/backpain-red-flags-sciatica and general knowledge).

### Review, second pass

Reviewer (a different agent), 26 Dec 2026. Whole note read as a first-month resident. Both new pictures downloaded, looked at, sha256 and size match, captions and alt agree, no face or name.

- Confirmed again in the English (GIRFT) pathway PDF: MRI within 4 hours of the request, incomplete syndrome operated on as quickly as possible, retention within 24 hours of MRI, 200 mL (20 times more likely), 600 mL (catheter), no rectal examination needed, two weeks for sciatica on both sides without other signs.
- Corrected: the pathway says that a talk with the spinal surgeon is not needed before the MRI and may delay it. The exam list now says ask radiology first and warn the spinal team.
- Added from the same PDF: about 6 in 10 patients who had emergency surgery had under 200 mL left.
- Explained: dimples of Venus, pars, gibbus.
- No id, answer key, dose or cut-off changed. Concepts in ortho-h.jsonl agree with their blocks, all under 200 characters.
- UNCHECKED, not a dose or limit: root table, stage table wording.
