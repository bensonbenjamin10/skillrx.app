# Media plan: aspergillosis (Harrison's 21e ch. 217, topic 1 of 1)

One topic for the chapter (pages 1676 to 1679, under 10 pages). 1 picture placed, no video, no active lesson (the
three forms are a comparison, taught by the spectrum table and questions; a stepwise case teaches no better here).

- `h-asp-spectrum`: one picture, after `b-asp-host-pearl`: a six-panel CT and chest film plate (scan) showing halo
  nodules, airway-invasive disease, a fungal ball with an air crescent, branching mucus plugs of ABPA and chronic
  fibrosing disease. One plate shows the whole spectrum the section teaches, and the later sections point back to it.
- `h-asp-abpa`: none placed. The mucus plugs are in panel D of the spectrum plate; a second CT would repeat it.
  Wanted later: a CT with high-attenuation mucus on mediastinal windows.
- `h-asp-cpa`: none placed. The fungal ball with an air crescent is panel C of the spectrum plate.
  Wanted later: a chest film of a simple aspergilloma in an old TB cavity.
- `h-asp-invasive`: none placed. The halo sign is panel A of the spectrum plate. Wanted later: a GMS stain of narrow
  septate hyphae with acute-angle branching (to set beside the Mucorales micrograph in ch. 218).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| aspergillosis-ct-spectrum | https://pmc-oa-opendata.s3.amazonaws.com/PMC13687686.1/cureus-0018-00000116685-i07.webp | CT spectrum of pulmonary aspergillosis: halo nodules, airway invasion, aspergilloma, ABPA plugs, chronic fibrosing disease (Figure 7) | Images: Cureus 2026;18(9):e116685, CC BY 4.0, via PMC | eb8b27d98e3cc33dc10257ff0a71b4736138c24ac51dcee8ba61ebeb03f7a8c9 |

Licence read from the S3 JSON: `license_code` "CC BY". 1600 x 1101 px. No faces, no brand names. Figure label
checked against the article XML (i07 is Figure 7). Not used by any other note.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 217; `source.pages` is the whole chapter, 1676 to 1679. Guidelines cited by name only.
- Tuning: 4 sections, 36 blocks, 9 questions (1, 3, 2, 3 by section), 17 cards, no lesson.

## Verify

1. ISHAM-AWG 2024 ABPA criteria: essential A. fumigatus sIgE 0.35 kUA/L or more and total IgE 500 IU/mL or more;
   two of A. fumigatus IgG, eosinophils 500/microlitre or more (historical count accepted), CT findings. Check
   whether the 2024 text also allows chest film fleeting opacities as the imaging criterion.
2. ABPA treatment: prednisolone about 0.5 mg/kg/day tapered over about 4 months, or itraconazole 200 mg twice a
   day for 4 months; response at 8 weeks as a total IgE fall of 20% or more (ISHAM 2024).
3. ABPA in "roughly one in ten" asthmatics at specialist clinics in India (Agarwal, IJTLD 2009 meta-analysis gave
   about 13% pooled); "hundreds of thousands" of Indian adults is a modelled estimate.
4. CPA (ESCMID/ERS 2016): 3 months, typical CT, Aspergillus IgG raised in over 90%.
5. India CPA source line "Sehgal IS et al., studies 2019 to 2022" is not a single citation; name the paper or
   drop it. "NTEP guidance on post-TB lung disease, 2024": confirm the document and its title.
6. EORTC/MSGERC 2020 galactomannan thresholds: serum 1.0, BAL 1.0, or serum 0.7 with BAL 0.8.
7. IDSA 2016 voriconazole dosing (6 mg/kg IV q12h x2 then 4 mg/kg q12h; oral 200 to 300 mg twice a day) and
   duration at least 6 to 12 weeks; isavuconazole as equal alternative (SECURE trial, after IDSA 2016).
8. Voriconazole trough target about 1 to 5.5 mg/L (ranges vary by guideline: 1 to 5.5, 1.5 to 4.5).
9. Posaconazole prophylaxis indications: AML/MDS induction and allogeneic HSCT with GVHD (IDSA 2016).
10. A. terreus intrinsic resistance to amphotericin B; A. flavus as the leading species in Indian sinus and
    corneal disease.

## Review (reviewer agent, 15 Dec 2026)

Checked against ISHAM-AWG 2024 (Agarwal, Eur Respir J 2024;63:2400061, full text read), ESCMID/ERS CPA 2016,
IDSA 2016 and EORTC/MSGERC 2020.

- Item 1, fixed: the 2024 imaging criterion also accepts fleeting opacities on the chest film; total IgE below 500
  is accepted when all other criteria are met; high-attenuation mucus is pathognomonic on its own. List, card
  `c-asp-abpa-two` and the Q on essential criteria (option D explanation) updated.
- Screening, fixed: ISHAM 2024 screens all newly diagnosed adult asthmatics in tertiary care (children only with
  difficult asthma), specific IgE preferred over skin test. Old text limited it to difficult asthma.
- Item 2 confirmed: prednisolone 0.5 mg/kg/day 2 to 4 weeks then taper over about 4 months; itraconazole 400 mg/day
  for 4 months; combination for recurrent exacerbations (2 or more in 1 to 2 years); response at 8 to 12 weeks with
  IgE fall of 20% or more; biologics for treatment-dependent ABPA.
- Item 5, fixed: vague Sehgal line and the unconfirmed "NTEP guidance on post-TB lung disease, 2024" removed (the
  only NTEP page found is a draft annexure that does not mention CPA). Replaced with Sehgal IS et al., Lancet Infect
  Dis 2022 (Chandigarh RCT, 164 patients: relapse at 2 years 10% with 12 months vs 38% with 6 months of
  itraconazole) and Denning DW et al., IJID Regions 2022 (TB-related CPA in India about 1.5 million, 5-year
  prevalence). One sentence on each added to `b-asp-india-cpa`.
- Items 3, 4, 6 to 10 confirmed against the named guidelines; isavuconazole is listed as an alternative primary
  therapy in IDSA 2016.
- No 2025 ESCMID/ECMM aspergillosis guideline found; the latest European one is ESCMID-ECMM-ERS 2017/2018.
- Still uncertain: "roughly one in ten" ABPA in Indian asthma clinics (pooled about 13% in 2009 meta-analysis); kept
  as approximate.
