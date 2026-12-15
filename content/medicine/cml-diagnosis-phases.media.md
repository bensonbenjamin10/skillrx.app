# Media plan: cml-diagnosis-phases (topic 1 of 2, Harrison's 21e ch. 105)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed (CC BY 4.0, licence checked in the PMC open-data JSON). No video; no active lesson (the chapter's lesson is in
`cml-tki-monitoring`).

- `h-cmd-biology`: none placed. A karyotype with the Ph chromosome or a dual-fusion FISH image would teach the
  translocation; none found under CC BY within the time cap. Candidate for a later own diagram of t(9;22).
- `h-cmd-clinical`: one picture. `b-cmd-film-image`, after `b-cmd-blood`: blood film (myeloid cells at all stages),
  marrow smear and hypercellular trephine in CML. Teaches that the CML film is a full maturation spectrum, not a
  blast picture. The caption notes the patient's pelvic myeloid sarcoma (extramedullary blast proliferation).
- `h-cmd-phases`: none. Phases and scores are tables.
- `h-cmd-first`: none. Baseline tests are a list.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| cml-film-marrow | https://pmc-oa-opendata.s3.amazonaws.com/PMC13093620.1/CNR2-9-e70514-g002.jpg | Peripheral blood film, marrow smear and trephine in chronic myeloid leukaemia (Figure 2) | Film and marrow: Cancer Rep (Hoboken) 2026;9(3):e70514, CC BY 4.0, via PMC | 5b4ade502fb1afc2e0f9fc396f32adb3945be0fccfa18ea2ee443b89c9fd0166 |

709 × 510 px. Not used by another note (grep of content/medicine for the sha256, 15 Dec 2026). The film at panel A
is at ×400 and does not show basophils clearly; a sharper chronic-phase film would be an upgrade.

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 105; `source.pages` 818 to 827. No block-level pages, figure numbers or quotations.
- Scope: topic 1 of 2 (biology, presentation, diagnosis, phases, risk, first days). TKI choice, monitoring, TFR,
  advanced-phase treatment and India's imatinib history are in `cml-tki-monitoring`.
- Tuning: 4 sections, 30 blocks, 6 questions (1, 2, 2, 1), 17 cards (4, 5, 5, 3), 1 picture.
  Warm-up: `q-cmd-leukemoid`, `q-cmd-phase`.

## Verify

1. "About 15% of adult leukaemias"; "perhaps 40% or more" found on a routine count.
2. Ph-positive ALL "about a quarter" of adult ALL, mostly p190.
3. Phase definitions: ICC 2022 AP blasts 10 to 19% and BP 20%; ELN 2020 AP 15 to 29% and BP 30%; WHO 2022 dropped AP
   and counts any increase in lymphoblasts as blast phase; ELN AP platelet criterion (below 100 × 10⁹/L).
4. High-risk ACA list (+8, +Ph, i(17q), +19, -7/7q-, 3q26.2, 11q23, complex karyotype).
5. Blast phase lineage split (about 70% myeloid, 25 to 30% lymphoid).
6. ELTS variables (age, spleen, blood blasts, platelets) and ELN 2020 preference.
7. Leucostasis threshold "usually above 300,000/µL" in CML.
8. HBV reactivation on TKIs (case reports; NCCN advises screening).
9. India block: median age late 30s to early 40s; higher share of e13a2; more advanced disease at presentation.
   Sources are generic; specific Indian studies should be named by the reviewer.

## Review (reviewer agent, 15 Dec 2026)

Confirmed: ELN 2020 AP/BP definitions and high-risk ACA list; ICC 2022 AP 10 to 19%, BP 20% (Arber, Blood 2022);
ELTS variables. Fixed: ICC blast phase counts lymphoblasts above 5% (WHO: any increase), not "any increase" in both;
CMML monocyte threshold now notes WHO 2022 0.5 × 10⁹/L; India block rewritten with named studies (Parikh, IJMPO
2013, TMH median age 36; Ganesan, IJHBT 2019, Chennai median 36; Ganesan and Kumar, J Glob Oncol 2017, noting a
population registry with a Western age pattern; Deb, IJMPO 2014). The claim of a higher e13a2 share in India was
not supported (Kolkata: e14a2 56%, e13a2 41%) and was removed; card and summary adjusted.
Still uncertain: leucostasis "usually above 300,000/µL" (textbook teaching, no guideline figure).
