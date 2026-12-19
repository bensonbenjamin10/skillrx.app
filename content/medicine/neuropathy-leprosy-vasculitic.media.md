# Media plan: neuropathy-leprosy-vasculitic (chapter 446, topic 3 of 3: leprosy, vasculitic and infective neuropathies)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed, no video, no active lesson (the chapter's one lesson is in `neuropathy-approach`).

- `h-npl-leprosy`: one picture.
  1. `b-npl-nerve-image`, after `b-npl-pnl`: a peripheral nerve biopsy expanded by granulomas with Langhans giant
     cells and a negative Fite-Faraco stain (borderline tuberculoid leprous neuritis). Teaches what "granulomas in
     the nerve" means and why pure neural leprosy is often smear and stain negative. A photo of a thickened great
     auricular or ulnar nerve would teach more; none found with an acceptable licence and no face in the cap.
- `h-npl-reactions`: none. Reactions are best shown by skin photos (red swollen patches, ENL nodules); candidates
  seen showed faces or large body areas. Candidate for a later pass.
- `h-npl-vasc`: one picture.
  2. `b-npl-vasc-image`, after `b-npl-vasc-dx`: sural nerve biopsy, CD3 stain, T cells around and entering the wall
     of a small epineurial vessel. Teaches "perivascular versus in the wall". The image shows wall infiltration
     without fibrinoid necrosis, and the caption does not claim necrosis.
- `h-npl-other`: none. Infections and amyloid are a table and prose.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| leprosy-nerve-granulomas | https://pmc-oa-opendata.s3.amazonaws.com/PMC13095098.1/pntd.0014212.g002.jpg | Borderline tuberculoid leprous neuritis in a peripheral nerve biopsy (Figure 2) | Histopathology: PLoS Negl Trop Dis 2026;20(4):e0014212, CC BY 4.0, via PMC | 863990a38333684f7308d1a601aa732519e36f76288d54769142a2a88ed0535c |
| vasculitic-nerve-cd3 | https://pmc-oa-opendata.s3.amazonaws.com/PMC13797507.1/pathophysiology-33-00088-g002.webp | Perivascular T-cell infiltrate around an epineurial vessel in a sural nerve biopsy (Figure 2) | Biopsy: Pathophysiology 2026;33(4):88, CC BY 4.0, via PMC | 92e27081c43ab6d502875a680b3b54188e36a1391cfef99a3b8727abe4738deb |

Licences read from the S3 `.json` (`license_code` "CC BY"). Sizes 792 x 594 and 1600 x 1349. Micrographs only; no
face or brand.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 446; `source.pages` 3480 to 3500. No block-level pages or quotations.
- Scope: leprous neuropathy (spectrum, pattern, pure neural leprosy, reactions, MDT), vasculitic neuropathy
  (systemic and non-systemic, biopsy, treatment), other infections (HIV, diphtheria, zoster, HCV, Lyme), sarcoid and
  amyloid. Dapsone and arsenic neuropathies are in `neuropathy-metabolic-toxic`; mononeuritis multiplex as a pattern
  is introduced in `neuropathy-approach`.
- Tuning: 4 sections, 35 blocks, 7 questions (2, 2, 2, 1), 16 cards (4, 4, 5, 3), 2 pictures. Warm-up: `q-npl-temp`,
  `q-npl-egpa`.

## Verify

1. WHO 2018 MDT doses and durations (rifampicin 600 mg and clofazimine 300 mg monthly; dapsone 100 mg and clofazimine
   50 mg daily; PB 6 months, MB 12 months) and the MB definition (more than five lesions, nerve involvement, or smear
   positive). NLEP has used "more than one nerve" for MB and moved PB patients to the 3-drug regimen (uniform MDT,
   2025?); check the current NLEP rule and say it if it differs.
2. Neuritis steroid course: prednisolone starting about 40 mg a day, tapered over at least 12 weeks (WHO/ILEP); NLEP
   may use 20 weeks for neuritis.
3. "More than half of world new cases" in India and the rising share of grade 2 disability (WHO WER 2024).
4. SDR-PEP for contacts in NLEP.
5. EGPA: neuropathy in more than half; ANCA positive in about a third (30 to 40%). ACR/VF 2021 induction for severe
   EGPA (cyclophosphamide or rituximab).
6. Non-systemic vasculitic neuropathy as the commonest single cause in biopsy series (PNS 2010 guideline).
7. Definite versus probable vasculitis on biopsy (PNS 2010 criteria).
8. Diphtheritic neuropathy timing: palatal palsy in weeks 1 to 3; accommodation paralysis; limb neuropathy weeks
   later (about 5 to 8 weeks). IAP Guidebook as the India source.
9. hATTR treatments named (tafamidis, patisiran, vutrisiran); check India availability is not implied.

### Reviewer checks (15 Dec 2026)

- 1: WHO 2018 doses, durations and MB definition confirmed. NLEP: DGHS letter (6 Mar 2025) moved PB patients to the
  3-drug regimen for 6 months from 1 April 2025; added to the India block. NLEP's revised PB/MB classification
  annexure was not read, so the note keeps the WHO definition.
- 2: prednisolone 40 mg tapered over at least 12 weeks (WHO 2018/ILEP) kept; longer courses for neuritis not stated.
- 3: WHO WER 2024: India over half of new cases confirmed. "Rising share of grade 2 disability" removed: MoHFW (PIB
  Oct 2025) reports G2D per million falling (4.68 to 1.88, 2014-15 to 2024-25).
- 4: NLEP PEP is still single-dose rifampicin (PIB 2025). Single-dose rifapentine (PEP++, China trial) is not
  programme policy, so not mentioned.
- 5: EGPA neuropathy over half, ANCA about 30 to 40%; ACR/VF 2021 cyclophosphamide or rituximab: confirmed.
- 6, 7: PNS 2010 confirmed. `q-npl-biopsy` said perivascular inflammation alone is "probable"; PNS requires extra
  markers for probable, so reworded to "suggestive" (explanation and memory cue).
- 8: diphtheria sequence confirmed. 9: hATTR drugs named without implying Indian availability.
