# Media plan: biliary-cbd-cholangitis-cancer (topic 2 of 2, ch. 346: CBD stones, cholangitis, PSC/PBC, gallbladder cancer)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video. This topic holds the chapter's one active lesson (`b-bcd-lesson`: sort findings into TG18 groups,
grade, choose early ERCP, then urgent short ERCP when she goes into shock), closing `h-bcd-chol`.

- `h-bcd-cbd`: one picture.
  1. `b-bcd-mrcp-image`, after `b-bcd-imaging`: MRCP with a dilated CBD and a labelled dark filling defect (stone),
     plus a labelled pancreaticobiliary maljunction. Teaches what a duct stone looks like on MRCP; the maljunction ties
     to the cancer risk list in `h-bcd-gbc`.
- `h-bcd-chol`: none. The criteria are tables and the lesson carries the case; an ERCP still would be decorative.
- `h-bcd-scler`: none placed. An MRCP of PSC beading would teach the pattern; search (Europe PMC) was failing with
  503 errors inside the 20-minute cap. Candidate for a later pass.
- `h-bcd-gbc`: none placed. A CT of gallbladder cancer invading the liver bed would teach the spread; not found within
  the cap. Candidate for a later pass.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| cbd-stone-mrcp-pbm | https://pmc-oa-opendata.s3.amazonaws.com/PMC13693573.1/cureus-0018-00000116772-i01.webp | MRCP showing a common bile duct stone and pancreaticobiliary maljunction (Figure 1) | MRCP: Cureus 2026;18(9):e116772, CC BY 4.0, via PMC | 3bea01766207a16f4f04ac0d913618ad4e6b6214721ea0a45152cf6c8a783d11 |

Checked: licence_code "CC BY" in the S3 JSON; 1600 x 1639 px; looked at by eye; no brand name or face (the brand name
in the article is only in Figure 2, not used).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 346; `source.pages` is the whole chapter, 2641 to 2651. No block-level pages,
  figure numbers or quotations.
- Scope: CBD stones and ERCP, cholangitis, PSC/PBC/IgG4 briefly, gallbladder cancer. PBC is taught fully in the
  cirrhosis chapter; here only for contrast. Gallstones and cholecystitis are in `biliary-gallstones-cholecystitis`;
  the TG18 organ-dysfunction thresholds are stated the same way in both.
- Tuning: 4 sections, 37 blocks, 9 questions (3, 2, 2, 2), 17 cards (5, 4, 3, 5), 1 picture, 1 lesson (4 steps,
  5 minutes). Warm-up: `q-bcd-asge-int`, `q-bcd-psc`.

## Verify

1. "10 to 15% of people with gallbladder stones have CBD stones".
2. ASGE 2019 risk groups (Buxbaum JL et al, GIE 2019): high = stone on US/cross-sectional imaging, or bilirubin above
   4 mg/dL and dilated CBD (above 6 mm with gallbladder), or ascending cholangitis; intermediate = abnormal liver tests,
   age over 55, dilated CBD; low = none.
3. ESGE 2019 (Manes G et al, Endoscopy 2019) characterised as "more sparing": check its wording on high-likelihood
   patients without cholangitis, its "cholecystectomy within 2 weeks after ERCP" statement, large-balloon dilation and
   cholangioscopy for difficult stones, and temporary stenting.
4. MRCP/EUS accuracy "about 90% or more"; EUS better under 5 mm.
5. Post-ERCP pancreatitis 3 to 10%; ESGE 2020 PEP guideline: rectal diclofenac or indomethacin 100 mg for all without
   contraindication; aggressive Ringer's when NSAIDs cannot be given; pancreatic stent in high risk.
6. Gallstone pancreatitis: APEC trial (Schepers NJ, Lancet 2020) for no benefit of urgent ERCP without cholangitis;
   PONCHO (da Costa DW, Lancet 2015) for same-admission cholecystectomy "halves readmissions" (check the figure).
7. TG18 cholangitis criteria and grade II markers (WBC above 12,000 or below 4,000; fever 39 °C or more; age 75 or
   more; bilirubin 5 mg/dL or more; albumin below 0.7 times the lower limit). Charcot's triad "in only a minority"
   (TG13 validation about 26% sensitivity).
8. Drainage timing: ASGE 2021 cholangitis guideline "within 48 hours"; ESGE 2019 "within 12 hours for septic shock,
   72 hours at the latest otherwise": confirm both numbers.
9. Antibiotics 4 to 7 days after source control; 2 weeks for Enterococcus or streptococcal bacteraemia (TG18).
10. India block: Khuroo MS, Lancet 1990 (biliary ascariasis); the "ICMR standard treatment workflows: surgery" source
    is named generally; confirm one exists for biliary disease or drop it.
11. PSC: "about 70% have IBD"; cholangiocarcinoma lifetime "10 to 15%", "a third within a year or two of diagnosis";
    surveillance wording (AASLD 2022, EASL 2022); colonoscopy every 1 to 2 years with colitis; high-dose UDCA harm
    (28 to 30 mg/kg).
12. PBC: AMA in about 95%; UDCA 13 to 15 mg/kg; second line elafibranor and seladelpar (2024 approvals), bezafibrate
    off label; obeticholic acid deliberately not named (EU authorisation revoked 2024; US status changed 2025).
13. GBC India block: registry statement "among the commonest cancers in women" in Gangetic and north-east registries
    (NCRP 2020); Sharma A et al, JCO 2010 (gemcitabine-oxaliplatin vs best supportive care vs 5-FU, AIIMS).
14. "About 1 in 100 gallbladders removed for stones holds an unsuspected cancer" (series range 0.2 to 3%).
15. Treatment table: T1a simple cholecystectomy; T1b and beyond re-resection of IVb/V and nodes; BILCAP adjuvant
    capecitabine; TOPAZ-1 and KEYNOTE-966; no percutaneous biopsy of a resectable mass (ICMR 2019 consensus wording).

## Reviewer check (15 Dec 2026, a different agent from the builder)

- Item 2 confirmed (ASGE 2019 Buxbaum: high = stone on imaging, bilirubin above 4 with dilated CBD, cholangitis;
  intermediate = abnormal liver tests, age over 55, dilated CBD).
- Items 3 and 8 confirmed from the ESGE 2019 full text (Manes, Endoscopy 2019): ERCP without cholangitis only with a
  stone on imaging, EUS/MRCP otherwise; cholecystectomy within 2 weeks of ERCP; limited sphincterotomy plus large-balloon
  dilation first line for difficult stones; cholangioscopy lithotripsy; temporary plastic stent; drainage within 12 h
  for septic shock and 48 to 72 h for moderate. Fixed: "72 hours as the outer limit" now "within 48 to 72 hours".
- Item 6 fixed: PONCHO (Lancet 2015) primary outcome 17% vs 5%, not "halves"; APEC wording correct.
- Item 7, 9 confirmed against TG18 (Kiriyama 2018; Gomi 2018).
- Item 10 fixed: ICMR has a standard treatment workflow "Common bile duct stone" (icmr.gov.in STWs); source renamed.
- Item 14 fixed: incidental cancer pearl now "roughly 1 in 100 in north Indian series (0.4 to 2%; fewer in the West)",
  from Indian series reviewed in PMC8329893.
- Items 11 to 13, 15: consistent with AASLD 2022 PSC (surveillance MRI/MRCP with or without CA 19-9; colonoscopy every
  1 to 2 years), EASL PBC 2017, elafibranor and seladelpar approvals 2024, Sharma A, JCO 2010, BILCAP, TOPAZ-1,
  KEYNOTE-966. Kept.
