# Media plan: marrow-aplastic-anaemia (topic 1 of 2, Harrison's 21e ch. 102)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, a trephine biopsy from an open-access case report (CC BY 4.0, licence checked in the PMC open-data JSON). No
video. The chapter's one active lesson is here (`b-maa-lesson`, one empty marrow from count to treatment).

- `h-maa-what`: none. Causes are a table; a Fanconi thumb photo was considered but inherited syndromes are a minor
  part of the topic.
- `h-maa-diagnose`: one picture. `b-maa-trephine-image`, after `b-maa-camitta`: a hypocellular, fat-filled trephine
  at three magnifications. Teaches what "cellularity under 25%" looks like and why a trephine, not an aspirate.
- `h-maa-treat`: the active lesson. Supportive care and the IST-or-transplant choice are taught by text and the case.
- `h-maa-pnh-prca`: none. A PNH flow plot would teach clone size; none found under CC BY in the time cap. PNH is
  covered in depth, with its treatment, in `haemolysis-immune-pnh`.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| aplastic-anaemia-trephine | https://pmc-oa-opendata.s3.amazonaws.com/PMC13611468.1/reports-09-00287-g001.webp | Bone marrow trephine with marked hypocellularity and fatty replacement in aplastic anaemia (Figure 1) | Histology: Reports (MDPI) 2026;9(3):287, CC BY 4.0, via PMC | 90bad637009ee0d25b056c4cfa872d3b51dfdc921f1eb90ac8d2b05872113cef |

Not used by another note (grep of content/medicine for the sha256, 15 Dec 2026). 1095 x 775 px.

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 102; `source.pages` 792 to 801. No block-level pages, figure numbers or quotations.
- Scope: aplastic anaemia, PNH as a marrow failure overlap (diagnosis only; treatment in `haemolysis-immune-pnh`),
  pure red cell aplasia and Diamond-Blackfan. MDS, including hypocellular MDS, is in `marrow-mds`. Megaloblastic
  pancytopenia is a differential here and a mimic in `marrow-mds`.
- Tuning: 4 sections, 32 blocks, 6 questions (1, 1, 2, 2 per section), 17 cards (5, 4, 4, 4), 1 picture, 1 lesson
  (4 steps, 6 minutes). Warm-up: `q-maa-camitta`, `q-maa-ist`.

## Verify

1. Incidence "about 2 per million" in the West, "two to three times" in Asia; peaks 15 to 25 and over 60.
2. BSH 2024 guideline: Camitta criteria as written, including reticulocytes under 60 x 10^9/L by automated count;
   chromosome breakage testing for younger patients (age cut-off in BSH 2024); sibling HSCT age guidance (no strict
   cut-off; "about 35 to 40" stated as common practice); bone marrow preferred graft; irradiated products around ATG.
3. Eltrombopag with hATG and CsA: NIH 2017 (overall response 87% at 6 months in the full-dose cohort) and RACE 2022;
   the note says "about 70 to 85%" as a range.
4. Ciclosporin trough 150 to 250 ng/mL; at least 12 months then slow taper.
5. Relapse "about a third"; clonal evolution "10 to 15% over 10 years".
6. PNH clone "in up to half" of aplastic anaemia patients.
7. India: higher incidence and younger age (AIIMS, PGIMER series); Thymogam (Bharat Serums) as an Indian equine ATG;
   generic eltrombopag; Thalassemia Bal Sewa Yojana extended to aplastic anaemia. The India block's source naming the
   Indian series is generic; the reviewer should name a specific paper or remove it.
8. Prophylactic platelets below 10 x 10^9/L (20 with fever); mould-active antifungal prophylaxis when neutrophils
   very low.

### Reviewer check (15 Dec 2026)

- Fixed: India block now names Shah S et al., Ann Hematol 2019;98:41-46 (GCRI Ahmedabad, 91 patients, Thymogam horse ATG, adult median age 29, 96% severe or very severe). Generic AIIMS/PGIMER source removed.
- Fixed: TBSY covers thalassaemia and aplastic anaemia transplants up to Rs 10 lakh (PIB, Ministry of Coal 2025).
- Fixed: eltrombopag response now RACE 68% vs 41% at 6 months (NEJM 2022); NIH higher.
- Fixed: chromosome breakage test "under about 50" (BSH 2016 table; BSH 2024 abstract does not contradict). Sibling HSCT age reworded: first-line to about 35 to 40, case by case 35 to 50 (BSH 2016).
- Removed: ciclosporin trough 150 to 250 (BSH 2016 gives 100 to 200 µg/L for IST; BSH 2024 full text not reachable).
- Still uncertain: BSH 2024 exact wording on irradiated products with ATG (BSH 2016 recommended them).
