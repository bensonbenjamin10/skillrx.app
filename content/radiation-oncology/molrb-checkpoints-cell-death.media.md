# Media plan: molrb-checkpoints-cell-death (topic 2 of 3, chapter 2 Molecular Cancer and Radiation Biology, Perez & Brady 8e)

## Coverage map

The chapter-wide coverage map (every sub-heading → the topic and block that teaches it, or why it was left out) is at
the top of `molrb-dna-damage-repair.media.md`. This note owns: cell death in all its forms (Table 2.1), radiation-
induced cell cycle delay (G1, S, G2/M), human papillomavirus, and genome instability and mutation. The cell cycle
primer at the start (`h-mol2-cycle`) covers the chapter's "Evading growth suppressors" section and Figure 2.1 from the
cycle side; the hallmark itself is tabulated in topic 3.

## Media for this note

One line per level-1 section. 0 pictures placed. A clinical photomicrograph would teach here (giant multinucleate
cells, micronuclei), but nothing suitable was found inside the chapter's picture cap and the chapter's own figures are
schematics we do not reproduce.

- `h-mol2-cycle`: none. Diagram wanted later (ours to draw): the cycle with its cyclin-CDK pairs, the restriction
  point and the pRb-E2F switch, with the sensitive (M, late G2) and resistant (late S) phases shaded.
- `h-mol2-checkpoints`: none. Diagram wanted later: the three checkpoints as three chains (p53-p21-CDK2;
  CHK2-CDC25A-CDK2; CHK1/2-CDC25C-14-3-3-CDK1).
- `h-mol2-death`: none placed. Wanted: a CC BY light micrograph or immunofluorescence of radiation-induced
  multinucleate giant cells and micronuclei. Searching Europe PMC for this was not attempted within the cap; a
  reviewer with time may look for "micronucleus assay irradiated cells" under CC BY.
- `h-mol2-hpv`: none. Diagram wanted later: E6→p53 and E7→pRb with the p16 feedback, matching `b-mol2-hpv-mn`.
  A p16 immunohistochemistry photomicrograph would also teach; the staging note may already want one.
- `h-mol2-instability`: none. Nothing to see.

## Verify (builder, 22 Dec 2026)

1. Cyclin-CDK pairings and the CDC25 isoforms (CDC25A for the intra-S checkpoint, CDC25C for G2/M) are the chapter's;
   the chapter names CHK2 Thr68 phosphorylation by ATM and CHK1 phosphorylation by ATR, which we restate.
2. "All mammalian cells, normal or transformed, arrest in G2 after radiation damage; p53 loss abolishes G1 arrest":
   the chapter states both. Strong claim, kept because the chapter and Hall & Giaccia agree.
3. "Radioresistant DNA synthesis is the hallmark of ataxia telangiectasia and Nijmegen breakage syndrome": from the
   wider literature (the chapter describes the ATM/NBS1-dependent slowing of synthesis but does not name the assay).
4. WEE1 and MYT1 as the kinases placing the inhibitory phosphate on CDK1: standard cell biology, not spelled out in
   the chapter; needed to explain WEE1 inhibitors.
5. Transfer of γH2AX-marked breaks from G1 into daughter cells: the chapter cites this; a reviewer may wish to check
   the primary paper before the claim is repeated elsewhere.
6. Cell death table rows (morphology and mechanism of mitotic catastrophe, apoptosis, senescence, autophagy,
   necroptosis, necrosis) follow the chapter's facts, in our own columns and wording. Ferroptosis (GPX4, SLC7A11) and
   pyroptosis are from the chapter's prose. "Increased ferroptosis after radiotherapy correlates with improved
   survival" is the chapter's claim, from correlative series only: kept hedged.
7. "4 Gy in 2 fractions for indolent lymphoma" as the clinical illustration of early apoptosis: standard practice
   (FORT trial lineage), not from this chapter. Reviewer: confirm the note does not contradict the lymphoma notes
   (`nhlrt-indolent-malt`).
8. Senescence-associated secretory phenotype as the driver of fibrosis, with TGF-β: the chapter supports the TGF-β
   fibrosis link in its gene expression section; the SASP framing is ours from current literature.
9. HPV: >200 genotypes, HPV16 and HPV18 as the main high-risk types, basal keratinocyte infection through
   microtrauma, episomal persistence, suprabasal S-phase re-entry, E6→p53, E7→pRb, KDM6A/B and p16 induction, and
   impaired DSB repair with greater radiosensitivity: all the chapter's, restated in our words.
10. India HPV block: CERVAVAC (Serum Institute of India) introduction into the Universal Immunisation Programme for
    girls aged 9 to 14; WHO 2022 position on a single-dose schedule; IARC India multicentre cohort (Basu et al.)
    supporting one dose; HPV testing or VIA from age 30 in the national programme. **Reviewer: check the current
    rollout status and age band, which were still moving through 2025-26, and the exact national screening age.**
11. "Oropharyngeal cancer in India is mostly tobacco and areca-nut related, with a lower p16-positive rate than the
    West": true of published Indian series, but the proportion varies widely by centre; no figure quoted on purpose.
12. Genomic instability: delayed instability gives mostly point mutations and small deletions while directly induced
    mutations are mostly large losses with loss of heterozygosity; no fingerprint identifies a radiation-induced
    cancer; Chernobyl childhood thyroid studies suggested non-random chromosomal damage. All the chapter's.
13. Originality: all prose, both tables, the mnemonic and the summary are ours. The death-mode table deliberately
    uses different columns from the book's Table 2.1 (we add "clinical home", drop its morphology-only split).

## Reviewer checks (independent reviewer, 22 Dec 2026)

- Item 10, India HPV block: **corrected**. The note said HPV vaccination had entered the UIP "for girls aged 9 to 14"
  with CERVAVAC. Checked against the MoHFW/PIB launch release and Gavi (fetched 22 Dec 2026): on 28 February 2026 India
  began free **single-dose** vaccination of **14-year-old girls** (about 1.15 crore; a 90-day campaign, then routine
  immunisation days, repeated yearly for the next cohort) with the quadrivalent **Gardasil**, procured with Gavi
  support. CERVAVAC is licensed but is not the programme vaccine; Gavi notes it is seeking WHO prequalification. All
  India Radio (21 November 2026): about 1 crore girls vaccinated, about 87% of the annual target. Screening: the
  government programme screens women aged 30 to 65 by VIA (PIB); the earlier "HPV testing or VIA from 30" was not the
  programme's wording. Burden now "about a fifth of new cases and nearly a quarter of deaths" (GLOBOCAN 2022).
  **Cross-note flag:** `cx-staging-workup` still says "girls aged 9 to 14"; that file belongs to another agent and was
  not edited here.
- Item 7: consistent with `nhlrt-indolent-malt` once reworded: 2 x 2 Gy is the palliative / response-adapted dose and
  24 Gy the curative one (`q-mol2-apop` now says so).
- `b-mol2-instability`: "bystander and abscopal phenomena" conflated a local laboratory effect with the immune-mediated
  abscopal effect; now bystander only, with the distinction stated.
- `b-mol2-second`: retinoblastoma (RB1) and Li-Fraumeni (TP53) are cancer-predisposition genes, not DNA repair genes;
  reworded.
- `q-mol2-instab` option A: sequencing of radiation-associated second cancers does show an excess of small deletions
  and balanced structural changes (Behjati et al., Nat Commun 2016; Chernobyl thyroid genomics, Morton et al.,
  Science 2021); the explanation now says these are group patterns, not an individual test.
- Originality: the G2/M "every mammalian cell, normal or transformed" phrasing echoed the book; reworded in
  `b-mol2-g2` and `q-mol2-g1`.
- The tuning note "section h-mol2-death makes 6 cards" is a warning only and was left (all six teach that section).
