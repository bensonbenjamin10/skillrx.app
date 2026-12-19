# Media plan: stroke-recognition (topic 1 of 3: recognise it, place it, image it)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed (open licence, CC BY), no video, no active lesson (the chapter's lesson is in `stroke-acute-treatment`).

- `h-srec-what`: none. Core and penumbra would suit an own Decode-style schematic (a shut MCA with a dark core and a
  grey penumbra ring); not drawn in this run. Candidate for the content head.
- `h-srec-syndromes`: one picture. `b-srec-medulla-image`, after `b-srec-lacunar`/`b-srec-posterior` and before the
  brainstem table: axial DWI of a right lateral medullary infarct (arrow). Why: shows how a tiny lesion gives the whole
  Wallenberg picture, and that posterior strokes need MRI. A vascular territory map would also teach; none sourced.
- `h-srec-first`: none. NIHSS and mimics are lists and tables; a picture would add nothing.
- `h-srec-imaging`: one picture. `b-srec-ct-image`, after `b-srec-ct`: the same basal ganglia infarct on CT at 3 hours
  (near normal) and 48 hours (clear hypodensity). Why: teaches that early CT rules out blood but often misses the
  infarct. A hyperdense MCA sign and a DWI-FLAIR mismatch pair would also teach; none with a clean licence found in the cap.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| stroke-lateral-medulla-dwi | https://pmc-oa-opendata.s3.amazonaws.com/PMC13137547.1/13256_2026_5957_Fig1_HTML.jpg | Diffusion-weighted MRI of a right lateral medullary infarct (Figure 1) | MRI: J Med Case Rep 2026;20:236, CC BY 4.0, via PMC | 56ba9ac78cb372e45d7299c22738a5f29f092724ab7d5221e2201318d53302d7 |
| stroke-ct-evolution | https://pmc-oa-opendata.s3.amazonaws.com/PMC13593602.1/fcvm-13-1828224-g001.webp | Serial non-contrast CT: left basal ganglia infarct at 3 hours and 48 hours (Figure 1) | CT: Front Cardiovasc Med 2026;13:1828224, CC BY 4.0, via PMC | daab8c7c2b570ae69daca6b432fe2fb752820e939f47eb531587371a29899cd9 |

Licences checked on the PMC open-data JSON: both `license_code` "CC BY". Sizes 892 x 893 (JPEG) and 1400 x 810 (WebP).
No names, faces or brand names visible. The CT patient had carotid fibromuscular dysplasia; the caption speaks only to
the CT evolution, which is what the picture shows.

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 427 (pages 3335 to 3347). Own words; guidelines 2026 AHA/ASA early management of
  acute ischaemic stroke (Prabhakaran et al., Stroke 2026) and 2021 AHA/ASA secondary prevention.
- Chapter split: topic 1 recognition, localisation and imaging; topic 2 (`stroke-acute-treatment`) thrombolysis,
  thrombectomy, first days and complications; topic 3 (`stroke-secondary-prevention`) TIA work-up, antithrombotics,
  arteries, risk factors. Topic 1 names treatments only to explain why imaging matters.
- Tuning: 4 sections, 40 blocks, 9 questions (2, 3, 2, 2), 16 cards (4, 5, 3, 4). Warm-up:
  `q-srec-wallenberg`, `q-srec-tia`, each re-asked after its teaching block.

## Verify

1. Flow thresholds written as "below roughly 20 mL/100 g/min neurons stop firing; below roughly 10 they die".
2. "About 1.9 million neurons a minute" (Saver, Stroke 2006).
3. India block: haemorrhage a larger share of strokes in India than Western series; strokes younger; ICMR-NCDIR
   population-based stroke registries named as a source (check the exact programme name).
4. NIHSS "6 or more with cortical signs" as an LVO predictor (written as a guide, not a cut-off).
5. FLAIR turns positive at "about 4 to 6 hours"; DWI-FLAIR mismatch within 4.5 hours (WAKE-UP); 2026 guideline
   wording for unknown-onset IVT (DWI lesion under one third of MCA territory).
6. ASPECTS 3 to 5 as "large core"; ASPECTS 6 or more as small core.
7. Lacunar syndrome sites (dysarthria-clumsy hand: basis pontis or genu of internal capsule).

## Review (reviewer agent, 15 Dec 2026)

- Confirmed: tissue-based TIA (AHA/ASA 2009); 1.9 million neurons a minute (Saver 2006); DWI-FLAIR mismatch and
  unknown-onset IVT (WAKE-UP; 2026 AHA/ASA 4.5 to 9 h / unknown onset with DWI-FLAIR or perfusion mismatch); glucose
  the only test needed before IVT; CTA without waiting for creatinine; ASPECTS 3 to 5 large core (2026 EVT criteria);
  lacunar sites and brainstem syndromes standard.
- FIXED: NIHSS "11 items" changed to 11 areas (15 scored items); the posterior-stroke example corrected (gait is not
  tested, so truncal ataxia may score 0 or 1; limb ataxia scores at most 2).
- Not further verified, left as general statements: flow thresholds (about 20 and 10 mL/100 g/min); ICMR-NCDIR
  population-based stroke registry naming.
