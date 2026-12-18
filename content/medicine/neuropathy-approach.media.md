# Media plan: neuropathy-approach (chapter 446, topic 1 of 3: the approach and nerve conduction patterns)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures (picture pass)
placed, no video. This topic holds the chapter's one active lesson (`b-npa-lesson`: one woman with burning feet taken
from pattern to nerve conduction to glucose tolerance test), in `h-npa-manage`.

- `h-npa-pattern`: none. The patterns are a table and a list; a stocking-and-glove body chart would be decorative.
- `h-npa-ncs`: 1 picture (picture pass, 18 Dec 2026): `b-npa-ncs-img` after `b-npa-axon-myelin`, labelled motor
  conduction traces with prolonged distal latency, reduced CMAP and temporal dispersion.
- `h-npa-tests`: 1 picture (picture pass, 18 Dec 2026): `b-npa-pescavus-img` after `b-npa-cmt`, side view of pes cavus
  with clawed big toe (CC BY-NC-ND: agreement, LEGAL-PENDING).
- `h-npa-manage`: none; the active lesson carries the section.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| ncs-demyelinating-motor-traces | https://pmc-oa-opendata.s3.amazonaws.com/PMC13646753.1/cureus-0018-00000115924-i01.webp | Motor nerve conduction traces: prolonged distal latency, reduced CMAP and temporal dispersion (Figure 1) | Tracing: Cureus 2026;18(9):e115924, CC BY 4.0, via PMC | 5f8928509ec4fca74eb4751ef42d250f92d784aca9715e1125c8a24d9b4e1bc0 |
| pes-cavus-hereditary-neuropathy | https://pmc-oa-opendata.s3.amazonaws.com/PMC13349262.1/AIAN-29-467-g001.jpg | Pes cavus deformity in hereditary neuropathy (Figure 1) | Photo: Ann Indian Acad Neurol 2026;29(3):467-9, CC BY-NC-ND 4.0, via PMC (licence agreement, LEGAL-PENDING) | f4c176590d8317732ff3d335f368aa6a63b198970256b122ec4ff20f4be7fd8f |

## Drafting notes (builders, 15 Dec 2026)

- Source: Harrison's 21e, chapter 446; `source.pages` is the whole chapter, 3480 to 3500. No block-level pages,
  figure numbers or quotations. Guidelines cited by name.
- Chapter split (21 pages, 3 topics): this topic (pattern, NCS, tests, CMT/HNPP, neuropathic pain);
  `neuropathy-metabolic-toxic` (diabetes, nutrition, drugs and toxins, systemic and paraproteins);
  `neuropathy-leprosy-vasculitic` (leprosy, vasculitis, infections, sarcoid, amyloid). GBS and CIDP are ch. 447.
  Screening of diabetic distal neuropathy and the foot sit in `dmc-nerve-foot-heart`; the trap
  `b-npa-trap-diabetic` points there.
- Tuning: 4 sections, 32 blocks, 7 questions, 15 cards, 0 pictures, 1 lesson. Warm-up: `q-npa-pattern`, `q-npa-demyel`.

## Verify

1. Tempo cut-offs in `b-npa-seven`: acute under 4 weeks, subacute 4 to 8, chronic over 8 (GBS/CIDP convention).
2. AAN/AANEM/AAPM&R 2009: highest-yield screening tests are blood glucose (with 2-hour OGTT), serum B12 (with
   metabolites) and serum protein immunofixation.
3. Needle EMG denervation appears 2 to 3 weeks after axonal injury.
4. CMT genetics: CMT1A = PMP22 duplication; HNPP = PMP22 deletion; MFN2 commonest CMT2 gene; GJB1 for CMTX1 with
   intermediate velocities.
5. NeuPSIG 2015 first line (duloxetine, pregabalin, gabapentin, TCAs), second line (capsaicin 8%, lidocaine 5%,
   tramadol), NNT about 4 to 7.
6. India block: "over half of the world's new leprosy cases" (WHO global leprosy update); the NTEP DR-TB 2021 source
   for linezolid neuropathy.

### Reviewer checks (15 Dec 2026)

- 1, 3, 4: confirmed (EAN/PNS 2021 CIDP tempo; fibrillations from about 2 to 3 weeks; PMP22 dup/del, MFN2, GJB1).
- 2: confirmed, AAN/AANEM/AAPM&R 2009 (glucose with OGTT, B12 with MMA, SPEP with immunofixation).
- 5: NeuPSIG 2015 (Finnerup, Lancet Neurol) NNTs: TCA 3.6, SNRI 6.4, gabapentin 7.2, pregabalin 7.7. Fixed "4 to 7"
  to "4 to 8" in `b-npa-pain-pearl` and its card.
- Q `q-npa-pain` option D reworded: ADA 2025 lists sodium channel blockers among initial drugs for painful diabetic
  neuropathy, so "not for painful polyneuropathy" was too strong.
- 6: WHO WER 2024 update: 172,717 new cases worldwide in 2024; India still over half. Confirmed.
- Consistent with `dmc-nerve-foot-heart` (pain drugs, B12 on metformin) and the mega-* notes.
