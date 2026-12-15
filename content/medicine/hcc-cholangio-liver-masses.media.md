# Media plan: hcc-cholangio-liver-masses (topic 3 of 3, ch. 82 Tumors of the Liver and Biliary Tree)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). No picture
placed, no video, no active lesson (chapter 82's lesson is in `hcc-bclc-treatment`).

- `h-hccc-cca`: none placed. An MRCP of a hilar (Klatskin) stricture with dilated intrahepatic ducts would teach the
  level of the block; the search (Europe PMC) failed with 503 errors inside the chapter's 20-minute picture cap.
  Candidate for a later pass.
- `h-hccc-gbc`: none. Gallbladder cancer is taught, with its own media plan, in `biliary-cbd-cholangitis-cancer`;
  this section is a pointer.
- `h-hccc-benign`: none placed. A multiphase MRI of a haemangioma (peripheral nodular enhancement filling in) would
  teach the pattern well; not found within the cap. Candidate for a later pass.
- `h-hccc-mets`: none. The approach is an algorithm.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 82 (pages 643 to 656, the whole chapter range). No block-level pages, figure numbers
  or quotations. Written from knowledge of the chapter and the named guidelines; no book PDF.
- Scope: cholangiocarcinoma (types, risks, level of block, work-up, CA 19-9, treatment, advanced and targeted
  therapy), gallbladder and ampullary cancer as pointers, benign solid tumours and cysts, rare primaries, metastases
  and an approach algorithm. Cross-refers to `biliary-cbd-cholangitis-cancer` (gallbladder cancer, PSC),
  `hcc-surveillance-diagnosis` (LI-RADS), hydatid and amoebiasis notes. PSC cholangiocarcinoma risk "roughly 10 to
  15%" matches `biliary-cbd-cholangitis-cancer`.
- Tuning: 7 questions (at most 3 per section), 13 cards (2 to 5 per section), no lesson.

## Verify

1. Site shares (perihilar 50-60%, distal 20-30%, intrahepatic 10-20%): AASLD 2023 gives intrahepatic as a larger
   share in recent series; check.
2. TOPAZ-1 (durvalumab) and KEYNOTE-966 (pembrolizumab) first-line; BILCAP capecitabine 6 months adjuvant.
3. Targeted second line: pemigatinib and futibatinib (FGFR2), ivosidenib (IDH1), zanidatamab or trastuzumab-based
   (HER2), dabrafenib-trametinib (BRAF V600E).
4. Incidental gallbladder cancer: re-resection for T1b and beyond (ICMR, NCCN); segments IVb and V named in the
   question.
5. Adenoma resection thresholds (5 cm after stopping oestrogen, any in men, beta-catenin activated): EASL 2016 and
   ACG 2024.
6. India block: biliary cancers in India more often gallbladder than bile duct (registry data), liver fluke not a
   significant cause in India.

## Review (reviewer agent, 15 Dec 2026)

Fixed: ICMR gallbladder cancer consensus given its year (2019), matching `biliary-cbd-cholangitis-cancer`.
Confirmed: TOPAZ-1 (NEJM Evidence 2022), KEYNOTE-966 (Lancet 2023), BILCAP capecitabine 6 months; targeted second line
(pemigatinib, futibatinib, ivosidenib, HER2, BRAF, NTRK, MSI-high). Incidental GBC T1b re-resection (IVb/V) and PSC
risk 10-15% match `biliary-cbd-cholangitis-cancer`. Adenoma resection rules (EASL 2016). Site shares kept as the
classic teaching split; intrahepatic share is rising in recent series (still a teaching approximation).
