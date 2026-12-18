# Media plan: haemolysis-immune-pnh (topic 2 of 3, Harrison's 21e ch. 100)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, a peripheral smear from an open-access case report (CC BY 4.0, licence checked in the PMC open-data JSON). No
video, no active lesson (the chapter's one lesson is in `haemolysis-microangiopathic-acquired`).

- `h-hip-aiha`: one picture. `b-hip-agglut-image`, after `b-hip-dat-detail`: red cell agglutination in cold agglutinin
  syndrome. Teaches the clumps that fool the analyser (false high MCV and MCHC); the caption notes the underlying AML,
  a reminder to look for a cause. Warm AIHA spherocytes are already shown in topic 1.
- `h-hip-treat`: none. A treatment ladder is a table.
- `h-hip-drug`: none. Transfusion reactions are actions in order, taught by the trap; a picture of a bag would be
  decorative.
- `h-hip-pnh`: none placed. A flow cytometry plot (CD59 or FLAER-negative population) would teach clone size; none
  was found under CC BY in the time cap. Candidate for a later own diagram.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| cold-agglutination-smear | https://pmc-oa-opendata.s3.amazonaws.com/PMC12480438.1/CCR3-13-e71061-g001.jpg | Peripheral blood smear with red cell agglutination in cold agglutinin syndrome (Figure 1) | Smear: Clin Case Rep 2025;13(10):e71061, CC BY 4.0, via PMC | ed52b8715da38e8f0f639adb62c5a1d41667e2afd0efe7abc76529c7d222a317 |

Not used by another note (grep of content/medicine for the sha256, 15 Dec 2026).

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 100; `source.pages` 776 to 790. No block-level pages, figure numbers or quotations.
- Scope: topic 2 of 3. The approach, the smear table and the DAT as a first split are in topic 1; MAHA, TTP and HUS,
  infections and toxins in topic 3.
- Fixed 15 Dec (finishing builder): `q-hip-transfuse` sat directly under `b-hip-transfuse-trap` and `q-hip-pnh-test`
  under `b-hip-pnh-dx`. The trap now comes before `q-hip-dat`, and `q-hip-pnh-test` follows `b-hip-pnh-tx`.
- Tuning: 4 sections, 32 blocks, 7 questions (2, 2, 1, 2 per section), 18 cards (5, 5, 3, 5), 1 picture. Warm-up:
  `q-hip-dat`, `q-hip-pnh-test`.

## Verify

1. DAT-negative AIHA "a few per cent" of cases.
2. About half of warm AIHA secondary; checkpoint inhibitors in the cause list.
3. Prednisolone 1 mg/kg; response "within about three weeks"; rituximab first line with steroids in severe disease
   (Jäger 2020 consensus); splenectomy "helps a majority".
4. Thromboprophylaxis advice in active AIHA (BSH 2017 and consensus wording).
5. Sutimlimab (anti-C1s) approval for CAD; rituximab with bendamustine as a CAD regimen.
6. PCH: Donath-Landsteiner antibody against P antigen; DAT C3 only.
7. Drug-induced immune haemolysis: ceftriaxone and piperacillin as the commonest current culprits.
8. Delayed haemolytic transfusion reaction "3 to 14 days".
9. PNH: ravulizumab every 8 weeks; pegcetacoplan, iptacopan and danicopan indications as written; meningococcal risk
   "around a thousand-fold" (some sources say 1,000 to 2,000-fold); vaccination at least two weeks before.
10. India blocks: Indian AIHA and PNH cohort patterns are written qualitatively; complement inhibitor availability in
    India as stated.

## Review (reviewer agent, 15 Dec 2026)

- Confirmed: warm AIHA prednisolone 1 mg/kg, rituximab first line in severe disease, thromboprophylaxis (BSH 2017;
  Jäger et al., Blood Rev 2020 consensus); CAD treatments incl. sutimlimab (FDA 2022) and rituximab-bendamustine; PCH;
  ceftriaxone and piperacillin; DHTR window; PNH C5 inhibitors, pegcetacoplan, iptacopan (FDA 2023, monotherapy),
  danicopan add-on; FLAER panel; eculizumab is CDSCO-approved in India for PNH and aHUS (AstraZeneca, biospectrumindia).
- Fixed: DAT-negative AIHA "a few per cent" changed to "about 5 to 10%" (Jäger 2020 consensus).
- Uncertain: Indian cohort patterns remain qualitative.
