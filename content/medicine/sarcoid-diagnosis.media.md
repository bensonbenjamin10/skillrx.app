# Media plan: sarcoidosis, presentation, chest stages and diagnosis (ch. 367, topic 1 of 2)

Harrison's 21e, chapter 367; `source.pages` 2829 to 2836 (whole chapter; 8 pages, two topics). No block-level pages,
figure numbers or quotations. 2 pictures placed, no video, 1 active lesson (the chapter's only one).

- `h-sxd-what`: none. The organ spread is a table; skin signs worth a photo (lupus pernio) came only with faces.
- `h-sxd-chest`: one picture. `b-sxd-bhl-image`, after `b-sxd-scadding`: frontal chest X-ray of bilateral hilar
  lymphadenopathy with clear lungs (Scadding stage I) in Löfgren syndrome (kind scan). Teaches the stage I film.
- `h-sxd-confirm`: one picture. `b-sxd-granuloma-image`, after `b-sxd-biopsy`: lung biopsy with well-formed
  non-caseating granulomas along the bronchovascular bundles, with a high-power inset (kind micrograph). Teaches
  what "non-necrotising" and "perilymphatic" look like in tissue.
- `h-sxd-tb`: none placed; the active lesson `b-sxd-lesson` (TB or sarcoid: sort the features, choose the sample,
  read the result, screen before steroids) closes the section. A side-by-side necrotic TB node vs sarcoid node CT
  would help; none found with CC BY in the time cap.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| sarcoid-bhl-lofgren-cxr | https://pmc-oa-opendata.s3.amazonaws.com/PMC12521635.1/CCR3-13-e71185-g003.jpg | Chest X-ray with bilateral hilar lymphadenopathy in Löfgren syndrome (Figure 3) | X-ray: Clin Case Rep 2025;13(10):e71185, CC BY 4.0, via PMC | d1832ba9ea411cfa68f707fffdbbb1de16c016233c2b002a0283e25a77c28306 |
| sarcoid-noncaseating-granulomas-lung | https://pmc-oa-opendata.s3.amazonaws.com/PMC13504228.1/RCR2-14-e70736-g001.webp | Lung biopsy with non-caseating granulomas along bronchovascular bundles (Figure 2) | Histology: Respirol Case Rep 2026;14(8):e70736, CC BY 4.0, via PMC | 4b61f8306cd300191249654c90c0603d85ed2db28d407433884929e3e1bcfab8 |

661 × 463 px and 1064 × 832 px. Licences checked in the PMC open-data JSON: `license_code` "CC BY" for both.
Neither file is used by another note (sha256 grep, 15 Dec 2026).

## Drafting notes (builder, 15 Dec 2026)

- Scope: what sarcoidosis is, organs at a glance, Löfgren and Heerfordt, Scadding stages, CT and lung function,
  ATS 2020 diagnosis (no-biopsy situations, EBUS-TBNA first, BAL, serum ACE, baseline organ screen), TB versus
  sarcoid in India. Organ detail, cardiac sarcoidosis and treatment are in `sarcoid-organs-treatment`.
- Cross-references: the CT block points to `ild-approach` for other ILD patterns; ILD fibrosis and antifibrotics
  are in `ild-ipf`.
- Tuning: 4 sections, 41 blocks, 7 questions (2, 2, 2, 1), 17 cards (4, 5, 5, 3), 2 pictures, 1 lesson.

## Verify

1. Organ frequencies in `b-sxd-organs` (skin and eye "about 25%", lungs over 90%); "a third to a half" found
   on a routine film.
2. Löfgren: HLA-DRB1*03, remission "in most within two years"; ankle periarthritis without rash more often in men.
3. Scadding remission ranges: I 60 to 90%, II 40 to 70%, III 10 to 20%, IV none.
4. ATS 2020 (Crouser et al., AJRCCM 2020;201:e26): no node sampling for asymptomatic BHL (conditional); EBUS-TBNA
   first over mediastinoscopy; BAL lymphocytosis and CD4:CD8 above 3.5 (about half reach it); against serum ACE
   for diagnosis; baseline ECG for all, eye exam, calcium, creatinine, ALP, CBC; both vitamin D forms before
   replacement.
5. Airflow obstruction "about a fifth".
6. Serum ACE raised in "about 60%"; list of other causes of a raised ACE.
7. India block: Chandigarh and Delhi series; Indian meta-analysis of mycobacterial DNA in sarcoid tissue (Gupta D
   et al., Eur Respir J 2007;30:508) is named generically; IGRA and TST weakness from anergy.
8. "A negative tuberculin test in an Indian adult with big hilar nodes is itself a clue": confirm wording is
   supported by Indian series.

## Reviewer check (15 Dec 2026)

- Confirmed: ATS 2020 (Crouser, AJRCCM 2020;201:e26): no node sampling when suspicion is high, incl. asymptomatic BHL
  (conditional); EBUS first over mediastinoscopy (conditional); baseline calcium (strong), eye exam and CBC
  (conditional), ECG, creatinine, ALP; against serum ACE for diagnosis; BAL CD4:CD8 above 3.5 (sensitivity about
  half). Scadding remission ranges, Löfgren HLA-DRB1*03 and male ankle-only form, organ frequencies: standard.
- Confirmed citations: Gupta D et al., Eur Respir J 2007;30:508 (mycobacteria meta-analysis); Gupta D et al., Chest
  2014;146:547 (EBUS-TBNA vs cTBNA RCT, PGIMER).
- No content changes needed. Still a judgement: "about a fifth" with airflow obstruction (series range widely);
  the TST pearl ("most Indian adults with TB nodes react") is reasoning from TB lymphadenitis series, not one study.
