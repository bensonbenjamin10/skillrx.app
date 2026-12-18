# Media plan: chronic and recurrent meningitis (Harrison's 21e ch. 139, topic 1 of 1)

Wave 3 light note, pages 1110 to 1116. One picture, no video, no active lesson.

- `h-chm-what`: none. Definition and causes are text and a table.
- `h-chm-workup`: `b-chm-tbm-mri`, contrast MRI of tuberculous meningitis: basal meningeal enhancement at diagnosis
  and thick basal exudate after 60 days of treatment (paradoxical worsening). It teaches the scan finding that
  points to TB and the paradoxical reaction named in the TB section. The source panels are unlabelled; the caption
  uses left and right columns as the source caption describes them (before, after two months).
- `h-chm-tbm`: none. The picture sits just above in the work-up section; regimens are a table.
- `h-chm-recur`: none. Recurrent causes are a table; the neurocysticercosis CT is in the tapeworm note.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| tbm-basal-exudate-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC7665695.1/pone.0241974.g002.jpg | Basal meningeal exudate in tuberculous meningitis before and after two months of treatment, MRI (Figure 2) | MRI: PLoS One 2020;15(11):e0241974, CC BY 4.0, via PMC | 3aafa5b3261779b14f6ec12a8a03c0819ccc35ea95f69ee6b1bf63fff5b954ff |

Licence checked in the S3 copy's JSON: license_code "CC BY". 752 x 722 px. Looked at: axial MRI only, no face, no
brand, no patient identifiers. Not used by any other note (sha256 grep).

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 139, pages 1110 to 1116. Original writing; guidelines named only.
- Counts: 4 sections, 22 blocks, 5 questions (1, 1, 2, 1), 10 cards (3, 3, 2, 2), 1 picture. Warm-up:
  `q-chm-define`, `q-chm-tbm`.
- Cross-referred by exact title: "Viral meningitis, CSF patterns and Indian look-alikes" (CSF table, Mollaret),
  "Cryptococcosis: meningitis in HIV, screening and beyond" (treatment, pressure), "Tapeworms: taeniasis,
  neurocysticercosis and hydatid disease" (NCC treatment). TB meningitis treatment matches "Treating and preventing
  tuberculosis" (12 months, steroid, ART delayed).

## Verify

1. Modified MRC grades: I GCS 15 no focal signs; II GCS 11 to 14 or 15 with focal signs; III GCS 10 or less.
2. NTEP/Index-TB: TBM 2HRZE + 10HRE (12 months).
3. Dexamethasone dose and taper (Thwaites, N Engl J Med 2004: 0.4 mg/kg/day for grade II/III, 0.3 for grade I,
   tapered over 6 to 8 weeks); ACT HIV (Donovan J et al., N Engl J Med 2023): no survival benefit in HIV-positive
   adults.
4. WHO: delay ART 4 to 8 weeks after starting TB treatment in TB meningitis.
5. Eosinophilic meningitis definition: 10 eosinophils/µL or more, or over 10% of CSF white cells; Angiostrongylus
   cases reported from Kerala.
6. Cytology volume: at least 10 mL, up to three samples.
7. Garg RK. Tuberculous meningitis. Acta Neurol Scand 2010 (citation).
8. Drug-induced aseptic meningitis list (ibuprofen, TMP-SMX, IVIG, lamotrigine).

## Review (reviewer agent, 17 Dec 2026)

Picture looked at (downloaded from the S3 copy; sha256 matches; 752 x 722; licence "CC BY" in the S3 JSON; article
Brain MRI findings in TBM, PLoS One 2020;15(11):e0241974, Fig 2 "paradoxical response ... after 60 days"). Alt text
now also names the bright round spot in the midbrain visible in the left column. Caption matches the source.

Fixed: treatment table notes WHO continuation is 10 months of HR (NTEP keeps E; matches 'Treating and preventing
tuberculosis'); steroid row now says dexamethasone cut deaths in the 2004 trial and remains standard (LAST ACT,
Nat Med 2025, found no clear benefit in HIV-negative CC/CT LTA4H genotypes; guidelines unchanged).

Verify list, checked:
1. Modified MRC grades correct.
2. NTEP 2HRZE/10HRE confirmed against the TB treatment note.
3. Thwaites 2004 dosing and 6 to 8 week taper correct; ACT HIV (Donovan, N Engl J Med 2023) no survival benefit.
4. Confirmed: WHO consolidated TB guidance, ART delayed at least 4 weeks and started within 8 weeks in TBM.
5. Eosinophilic meningitis definition standard; Kerala Angiostrongylus reports exist; kept.
6, 8. Standard; kept. 7. Garg RK, Acta Neurol Scand 2010 kept.
Cryptococcus CD4 under 100 matches 'Cryptococcosis: meningitis in HIV, screening and beyond'; Mollaret wording matches
'Viral meningitis, CSF patterns and Indian look-alikes'.
