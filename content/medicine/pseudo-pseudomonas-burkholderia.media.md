# Media plan: Pseudomonas, melioidosis and Stenotrophomonas (chapter 164, one topic)

One line per level-1 section: what media it wants, or none and why (`docs/agents/content-media.md` §1).
1 picture placed (reused), 1 active lesson (`b-ps-lesson`, melioidosis), no video. Europe PMC search returned HTTP
503 throughout the builder run on 17 Dec 2026, so no new picture could be found or licence-checked.

- `h-ps-organism`: one picture, placed. After `b-ps-syndromes`: `b-ps-eg-image`, ecthyma gangrenosum, black eschar
  with a red halo (kind: photo). Reused from caninfx-defects-prophylaxis (same sha256); source title and credit
  copied exactly. The caption says honestly that this patient's lesion grew S. pyogenes and that Pseudomonas is the
  classic cause in neutropenia.
- `h-ps-treatment`: none. Drug choice is a matter of lists and the DTR-PA definition; no image teaches it.
- `h-ps-melioid`: one picture wanted, not placed, plus the active lesson `b-ps-lesson`. After `b-ps-melioid-lab`:
  B. pseudomallei colonies on Ashdown agar (dry, wrinkled, purple) or an ultrasound/CT of multiple small splenic
  abscesses (kind: photo or scan). Source when Europe PMC is back (queries: "melioidosis Ashdown agar colonies",
  "melioidosis splenic abscess"); CC BY or CC0 only.
- `h-ps-others`: none. Stenotrophomonas and B. cepacia have no picture a learner must recognise.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| melioidosis-splenic-abscess-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC7270831.1/cureus-0012-00000007956-i02.jpg | Multiple splenic abscesses in melioidosis on contrast CT (Figure 2) | Scan: Cureus 2020;12(5):e7956, CC BY 4.0, via PMC | 8d7269377b195dcb423de73c10fe028030739fb0495fd7fcf7cb5273ffeb3605 |
| ecthyma-gangrenosum-eschar | https://pmc-oa-opendata.s3.amazonaws.com/PMC13378733.1/cureus-0018-00000111039-i02.jpg | Ecthyma gangrenosum: a black eschar with surrounding erythema on the upper arm (Figure 2) | Photo: Cureus 2026;18(6):e111039, CC BY 4.0, via PMC | 52b3597b8004e9bca90eb8cb69f1f61d1daf69eaabb91c826fce458de1dd4bdf |

Reused: already in the library from caninfx-defects-prophylaxis (licence "CC BY" read there; 750 x 585 px). Title
and credit copied exactly from that note's block.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 164; `source.pages` is the whole chapter, 1284 to 1290. No block-level pages,
  figure numbers or quotations. Guidelines cited by name only.
- One topic for the chapter, as instructed. Cross-refers, without repeating: hai-hospital-infections (VAP, CLABSI,
  infection control), UTI notes (complicated and catheter UTI), gnb-enteric-bacilli (carbapenemase classes and
  testing). Consistent with gnb: NDM and VIM are metallo-enzymes not inhibited by avibactam or relebactam.
- Tuning: 4 sections, 36 blocks, 8 questions (2, 3, 2, 1), 17 cards (4, 5, 5, 3).

## Verify

1. IDSA 2024 DTR-PA definition (eight drugs) and preferred agents (ceftolozane-tazobactam, ceftazidime-avibactam,
   imipenem-relebactam; cefiderocol alternative; cefiderocol preferred for MBL-producing DTR-PA).
2. IDSA 2024: carbapenem-resistant but traditional-beta-lactam-susceptible P. aeruginosa: use the non-carbapenem at
   high dose, extended infusion.
3. AMRSN: "carbapenem resistance in a large share of P. aeruginosa from Indian ICUs, much of it VIM and NDM": confirm
   with the 2023 report; no percentage given on purpose.
4. Melioidosis: diabetes in more than half of patients; mortality 10 to 40%; incubation 1 to 21 days.
5. Darwin 2020: ceftazidime 2 g 6-hourly; meropenem 1 g 8-hourly, 2 g for CNS; intensive durations (2 weeks
   minimum; about 4 weeks deep abscess; 6 weeks osteomyelitis; 8 weeks CNS); TMP-SMX weight bands (over 60 kg
   320/1600 mg bd; 40 to 60 kg 240/1200 mg bd) with folic acid; eradication 3 months, 6 months for CNS and
   osteomyelitis; adjunctive TMP-SMX in intensive phase for CNS, bone and joint, skin, prostate.
6. Limmathurotsakul 2016 (Nat Microbiol): India/South Asia among highest predicted burden; Indian clusters (coastal
   Karnataka, Kerala, Tamil Nadu, Puducherry, Odisha); Indian series show many bone and joint presentations.
7. Citation "Vidyalakshmi K et al. Trop Doct 2012": confirm title and year, or replace with another Manipal series.
8. "About one in ten relapse without eradication" (q-ps-melioid-rx explanation): confirm, or soften.
9. IDSA 2024 Stenotrophomonas: two of TMP-SMX, minocycline, cefiderocol, levofloxacin; or ceftazidime-avibactam
   plus aztreonam; ceftazidime alone no longer advised.
10. Burkholderia cepacia outbreaks from contaminated solutions in India; equine glanders still reported in India.
11. Melioidosis lesson: meropenem then switch to ceftazidime once out of shock (Darwin allows either; check wording).

## Reviewer (17 Dec 2026, a different agent from the builder)

Picture added: `b-ps-melioid-image` (CT, multiple splenic abscesses) after `b-ps-melioid-clinical`; found via OpenAlex
(Europe PMC 503). Licence "CC BY" read from PMC7270831.1.json; 800 x 330 px; looked at: no faces, no text but A/B.
Rejected: Gram stain from the same paper (bipolar staining not visible at that size).

Fixes made: India Pseudomonas block rewritten on AMRSN 2024 figures with the Indian MBL regimen (cefiderocol not sold
in India); Vidyalakshmi citation corrected (it is Int J Infect Dis 2012;16:e491-7, not Trop Doct); "one in ten relapse"
removed from q-ps-melioid-rx.

Verify list, outcome:
1-2. Confirmed against IDSA 2024: DTR-PA definition (8 drugs), preferred ceftolozane-tazobactam, ceftazidime-avibactam,
   imipenem-relebactam, cefiderocol alternative and preferred for MBL; high-dose extended-infusion traditional agent
   when carbapenem-resistant but otherwise susceptible.
3. Confirmed and quantified: AMRSN 2024, P. aeruginosa imipenem resistance 43% (26% in 2017), meropenem 38% (31.3%);
   carbapenem resistance mainly NDM and VIM.
4. Diabetes in over half, mortality 10-40%, incubation 1-21 days: consistent with Darwin and Wiersinga (NEJM 2012).
5. Darwin 2020 revision (Sullivan et al., PLoS NTD 2020): doses, intensive durations, TMP-SMX weight bands with folic
   acid, 3 months eradication (6 for CNS and osteomyelitis), adjunctive TMP-SMX sites: confirmed.
6. Limmathurotsakul 2016 (India the highest predicted burden) and Indian clusters: confirmed in outline.
7. Corrected (see above).
8. Removed the number.
9. IDSA 2024: two of TMP-SMX, minocycline, tigecycline, cefiderocol, levofloxacin, or ceftazidime-avibactam plus
   aztreonam; ceftazidime not advised. Note omits tigecycline (minocycline preferred); acceptable.
10. B. cepacia outbreaks from contaminated solutions in India and equine glanders in India: well reported; no single
    citation added.
11. Meropenem in shock then ceftazidime: Darwin allows either drug; kept.
