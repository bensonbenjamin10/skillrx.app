# Media plan: biobasic-damage-oxygen-death (topic 2 of 3, chapter 3 Biologic Basics of Radiation Oncology, Perez & Brady 8e)

One line per level-1 section. No picture placed. The best hypoxia picture found (FMISO PET dose painting, PMC9410424 Fig 1, sha256 3ad02f97...) is already used in tumpath-hypoxia-hif-angiogenesis, which this note cross-refers for imaging and hypoxia modification, so it is not repeated here.

- `h-bb2-dna`: none. Wanted later: own diagram of direct versus indirect action and of an isolated versus clustered lesion.
- `h-bb2-oxygen`: none. Wanted later: own drawing of relative radiosensitivity against pO2 (half-maximal about 3 mmHg) and OER against LET.
- `h-bb2-hypfrac`: none. Wanted later: own biphasic survival curve (oxic slope then hypoxic tail) and a Thomlinson-Gray tumour cord sketch.
- `h-bb2-death`: none; the death-mode table carries it. A CC BY micrograph of mitotic catastrophe (micronuclei, multinucleate cells) would help; not searched within the time cap.

Coverage map for the whole chapter: see biobasic-survival-tcp.media.md.

## Drafting notes (builder, 22 Dec 2026)

- Hypoxia measurement and modification trials (Eppendorf, pimonidazole, FMISO, ARCON, BCON, nimorazole, meta-analysis, p16, anaemia, NFHS-5) are taught in tumpath-hypoxia-hif-angiogenesis and the anaemia India block of rb-five-rs-lq; this note cross-refers and does not repeat them. New here: fixation timing, OER by dose and LET, the K curve, the biphasic curve and hypoxic fraction, a worked hypoxic-fraction model, reoxygenation kinetics, smoking India block, death modes.
- Worked model computed by script: α 0.3, β 0.03, OER 2.5 applied as α/OER and β/OER²: SF2 oxic 0.487, hypoxic 0.772; 30 fx, no reoxygenation: oxic survivors 0.41, hypoxic 4,197; full reoxygenation 0.416 survivors, TCP 66%.
- The chapter says photon damage is ">70%" indirect; Hall says about two thirds; the note says "about two thirds or more". The chapter gives half-maximal sensitisation at about 4 mmHg; Hall about 3 mmHg; the note gives 3 mmHg "often quoted as 3 to 4".

## Verify

1. Lesions per Gy per cell: about 1,000 SSB, 40 DSB, >1,000 base damages (Hall and Giaccia 8e).
2. OER at low doses per fraction possibly about 2 (Palcic and Skarsgard 1984; Hall).
3. Neutron OER about 1.6; carbon OER falling with LET.
4. Powers and Tolmach 1963 (Nature): about 1% hypoxic cells in a mouse lymphosarcoma.
5. Moulder JE, Rockwell S. IJROBP 1984;10:695-712: hypoxic fractions in rodent tumours, median 10 to 20%.
6. Thomlinson and Gray 1955 (Br J Cancer): necrosis beyond about 150 µm.
7. Brown JM 1979 (Br J Radiol): acute hypoxia.
8. Persistent FMISO hypoxia in week 2 predicting local control (Zips 2012; Löck 2017, Radiother Oncol): stated without numbers.
9. Lassen P et al. Radiother Oncol 2010;94:30-5: nimorazole benefit confined to p16-negative tumours in DAHANCA 5.
10. GATS-2 India 2016-17: 28.6% of adults use tobacco. National tobacco quitline number 1800-11-2356.
11. Browman GP et al. NEJM 1993;328:159-63: continued smoking during head and neck RT, worse survival.
12. LIG4 syndrome and Nijmegen breakage syndrome as clinical radiosensitivity syndromes.
13. RBE peak near 100 keV/µm (Barendsen; Hall).

## Reviewer check (22 Dec 2026, separate agent)

- Worked hypoxic model recalculated: oxic SF2 0.4868, hypoxic SF2 0.7717 (α/2.5, β/6.25); 30 fx: oxic survivors 0.411, hypoxic 4,197; full reoxygenation 0.415, TCP 66%. Correct.
- OER at 2 Gy (item 2): changed "possibly about 2" to "perhaps about 2 to 2.5" (Palcic and Skarsgard 1984), in line with rb-five-rs-lq ("a little lower at low doses") and modif-hypoxia-sensitisers ("lower, nearer 2"). The chapter gives OER 2 to 3 for low LET. Note for the consistency pass: a distractor explanation in rb-five-rs-lq says an OER of 1.5 to 2 is "not for X-rays at clinical doses", which sits uneasily with the low-dose data; not edited here (another agent's file).
- Oxygen diffusion (item 6): Thomlinson and Gray's viable rim was about 100 to 180 µm with a calculated diffusion distance of about 150 µm; later estimates are nearer 70 µm. Block, summary and card now say 70 to 150 µm, matching tumpath-hypoxia-hif-angiogenesis.
- Half-maximal oxygen effect: chapter Figure 3.2 gives about 4 mmHg; note keeps 3 mmHg "often quoted as 3 to 4" (Hall). Low-LET indirect share: chapter ">70%", note "about two thirds or more": consistent.
- Item 10: GATS-2 28.6% and the national tobacco quitline 1800-11-2356 (toll-free) confirmed from recall; web search unavailable in this pass. Web-checked 22 Dec 2026 (below).

## Web check (22 Dec 2026, search restored; separate agent)

- Item 10: **confirmed**. NTCP FAQ (ntcp.mohfw.gov.in/faqs): National Tobacco Quit Line toll-free 1800-11-2356 (also
  written 1800 112 356); GATS-2 (2016-17) any tobacco use 28.6% of people aged 15 and over (34.6% in GATS-1). No edit.
