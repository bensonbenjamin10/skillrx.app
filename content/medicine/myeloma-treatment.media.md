# Media plan: treating myeloma, and AL amyloid, Waldenström and POEMS (topic 2 of 2, ch. 111)

No pictures placed, no video, no active lesson (the chapter's lesson is in `myeloma-diagnosis`).

- `h-myt-first`: none. Regimens and toxicities are a table; a picture would be decorative.
- `h-myt-support`: none. An MRI of cord compression would teach, but cord compression is taught in the oncology
  emergencies notes; not worth a slot here.
- `h-myt-amyloid`: two pictures (picture pass, 18 Dec 2026), both from one AL amyloidosis case (Cureus 2026, CC BY
  4.0). `b-myt-macroglossia-img` after `b-myt-al-what`: macroglossia, mouth and chin only, no face. `b-myt-congo-img`
  after `b-myt-al-dx`: tongue biopsy, Congo red with apple-green birefringence under polarised light, arrowed.
- `h-myt-other`: none placed. Wanted: a fundus photo of hyperviscosity retinopathy (sausage veins). The picture pass
  (18 Dec 2026) found a good CC BY wide-field pair (PMC13776979 Fig 2) but it carries the camera maker's name;
  rejected.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| al-amyloid-macroglossia | https://pmc-oa-opendata.s3.amazonaws.com/PMC13265085.1/cureus-0018-00000108908-i01.jpg | Macroglossia in systemic AL amyloidosis, diffuse tongue enlargement (Figure 1) | Photo: Cureus 2026;18(5):e108908, CC BY 4.0, via PMC | 25895527de0b8ce96f89b7dd4a0059cbe5c73877375d9d146cbc79bc6fa9af31 |
| al-amyloid-congo-red-tongue | https://pmc-oa-opendata.s3.amazonaws.com/PMC13265085.1/cureus-0018-00000108908-i08.jpg | Tongue biopsy, Congo red with apple-green birefringence under polarised light in AL amyloidosis (Figure 8) | Micrograph: Cureus 2026;18(5):e108908, CC BY 4.0, via PMC | f766e3ff11c913c5ec03332cdcdf5b92ab544ca3c4a9217255017240ef666eca |

Licence read from the PMC S3 .json (license_code "CC BY", 4.0 in the article). Sizes 750 x 775 and 750 x 586. No faces, no brand names.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 111, pages 866 to 877. AL amyloid is kept here as the task asked, though Harrison's
  gives amyloidosis its own chapter; no page reference outside ch. 111 is claimed.
- Cross-references in text: the DVT and PE treatment note (`vte-treatment`) for anticoagulants, the hypertrophic and
  restrictive hearts note (`cmp-hcm-restrictive`) for cardiac amyloid.

## Verify

1. D-VRd in transplant-eligible (PERSEUS, NEJM 2024) and D-VRd/Isa-VRd in transplant-ineligible (CEPHEUS, IMROZ 2024); D-Rd (MAIA).
2. Transplant fitness "up to about 70" wording.
3. Levofloxacin prophylaxis for the first 12 weeks (TEAMM trial, Lancet Oncol 2019).
4. Fluids "about 3 L a day" in cast nephropathy; plasma exchange no clear benefit (MERIT trial).
5. Fat pad aspirate sensitivity "about 70 to 80%"; lambda to kappa about 3:1 in AL.
6. Mayo 2012 AL stage variables (NT-proBNP, troponin T, dFLC 180 mg/L).
7. Waldenström: MYD88 L265P over 90%; IgM above about 40 g/L before rituximab: plasma exchange or hold rituximab.
8. POEMS: lambda nearly always; solitary bone plasmacytoma: "about half progress within ten years".
9. India block sources: confirm a specific IMAGe consensus document and the ICMR consensus document for multiple
   myeloma (year and title).

## Review (reviewer agent, 15 Dec 2026)

Confirmed: 1 (PERSEUS, Sonneveld NEJM 2024, D-VRd then D-R maintenance; CEPHEUS D-VRd and IMROZ Isa-VRd 2024/25; MAIA D-Rd), 3 (TEAMM, Drayson Lancet Oncol 2019), 4 (IMWG renal guidance; MERIT, Clark Ann Intern Med 2005), 6, 7 (IWWM: plasmapheresis before rituximab at IgM 4,000 mg/dL or more), 8.
Fixed: maintenance now says "with daratumumab, as in PERSEUS".
Fixed: 9, India sources are now Yanamandra et al, Indian J Hematol Blood Transfus 2017;33(1):15-21 (IMAGe consensus) and ICMR Consensus Document for Management of Multiple Myeloma, 2017.
Still uncertain: 2 and 5 are approximate wording only (fat pad sensitivity varies by series).
