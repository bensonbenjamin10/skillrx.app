# Media plan: Vaccines for Indian children: national and IAP schedules, catch-up and reactions

- `h-imm-base`: none. The schedules are tables; a picture would repeat them.
- `h-imm-sched`: none. The schedules are tables; a picture would repeat them.
- `h-imm-catch`: none. The schedules are tables; a picture would repeat them.
- `h-imm-aefi`: none. The schedules are tables; a picture would repeat them.

## Coverage map

- National schedule, IAP 2025 additions, catch-up, age limits: `b-imm-nis`, `b-imm-iap`, `b-imm-late`, `b-imm-limits`
- Live and non-live vaccines, rules of spacing: `b-imm-kinds`, `b-imm-rules`
- Special situations (HIV, SCID, steroids, asplenia, HBsAg mother), nirsevimab: `b-imm-special`, `b-imm-rsv`
- Reactions, contraindications, cold chain, open vials, reporting: `b-imm-react`, `b-imm-true`, `b-imm-store`, `b-imm-report`
- Left out: the US schedule (not used here); rabies, meningococcal, travel vaccines (their own notes in PLAN.md)

## Verify

Confirmed while building:
- IAP 2025 schedule, HPV doses, influenza at 6 and 7 months, typhoid conjugate, MMR ages, nirsevimab doses: IAP-ACVIP, Indian Pediatr 2026;63:311-324 read.
- National schedule doses and sites: MoHFW schedule read. Third fIPV since January 2023: PMC13486357. HPV campaign of 28 February 2026: PIB release read.

Reviewer (25 Dec 2026)

Confirmed:
- MoHFW (Immunization Handbook for Medical Officers and Health Workers, FAQ for programme managers, state schedule sheet of December 2023): BCG to 1 year, OPV zero dose to 15 days, MR to 5 years, DPT to 7 years, JE to 15 years; first pentavalent, rotavirus, fIPV and PCV dose to 1 year, then finish at any age; DPT in place of pentavalent after 1 year; MR doses 4 weeks apart; DPT at 5 to 7 years; open vials 28 days; 4-hour rule; paralysis 4 to 30 days after OPV.
- IAP-ACVIP 2025: every row of the IAP and HPV tables; nirsevimab doses. PIB: HPV campaign, girls of 14, from 28 February 2026.
- CDC General Best Practice Guidance: dose 5 or more days early does not count; 4 weeks between live injected or nasal vaccines; steroid dose of 2 mg/kg or 20 mg for 14 days; encephalopathy within 7 days.
- Vaccine and HBIG within 12 hours (CDC and AAP advice restated by immunize.org).

Corrected:
- fIPV-3 goes in the left upper arm (was not stated; doses 1 and 2 go in the right).
- Anaphylaxis: "about one in a million" to 1 to 20 in a million by vaccine (MoHFW handbook).
- MR fever and seizure 7 to 12 days to 6 to 12; intussusception first week to 3 to 14 days, 1 to 2 in 100,000; DPT seizure to within 3 days (MoHFW handbook).
- BCG in HIV: allowed once on treatment, well, and CD4 above 25% under 5 years (WHO TB Knowledge Sharing Platform).
- Rotavirus vaccine added to the 4-hour list. Shake test does not apply to IPV.
- fIPV and PCV catch-up gap: 8 weeks, not 4. Booster added for the child of 5 to under 7 years.
- Nirsevimab: 200 mg in a second season added.
- HBsAg row: "do not delay for a test result" reworded, since the mother is already known to be positive.

Removed: BCG scar "by 12 weeks".

UNCHECKED (standard teaching, source not opened):
- HBIG volume of 0.5 mL; 4-week wait after stopping high-dose steroid; immunoglobulin gap of at least 3 months.
- MR and varicella withheld in HIV when CD4 is below 15%.
- Td, Td and booster from 7 years; 2 weeks before splenectomy.

Settled after the review (26 Dec 2026), so no longer UNCHECKED: HBIG 0.5 mL within 12 hours of birth (KASL guideline, PMC13430407); live vaccines 4 weeks after high-dose steroid stops (PMC13150914, PMC13407813).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-bcg-lymphadenitis | https://pmc-oa-opendata.s3.amazonaws.com/PMC11056047.1/12981_2024_614_Fig1_HTML.jpg | BCG lymphadenitis of the right armpit in an infant with HIV (Figure 1) | Photograph: AIDS Res Ther 2024;21(1):25, CC BY 4.0, via PMC | 4303181429964862b7293af0d384bd1fad5462bcb10e6d3a189f76eeb8ba35d5 | after `b-imm-nodecase`: What a complicated BCG node looks like, against the harmless small one |
| paed-vaccine-storage-limits | https://pmc-oa-opendata.s3.amazonaws.com/PMC13084896.1/bmjmed-5-1-g002.jpg | Storage limits of unopened vaccine vials in fridge and freezer (Figure 2) | Diagram: BMJ Med 2026;5(1):e001835, CC BY 4.0, via PMC | 1f41a87a7884ae215dad3dc011fc42c385284e100da8d742d1bd9aca4cfac37f | after `b-imm-store`: Which vaccines may be frozen and which live only in the refrigerator |
