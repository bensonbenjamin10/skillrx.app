Covers ch. 366, 368, pages 2826-2828 (ch. 366) and 2837-2839 (ch. 368); source.pages holds ch. 366 only.

# Media plan: Relapsing polychondritis and IgG4-related disease (grouped note, Harrison's 21e ch. 366 + 368)

Wave 3 light grouped note. One line per level-1 section: the media it carries, or none and why. 1 picture, no
video, no active lesson.

- `h-rpi-rp`: none. An auricular chondritis photo sparing the lobule would teach; Europe PMC was down (503) and the
  OpenAlex CC BY hits checked (PMC9770012, a CT; PMC8465544, a CT and PET composite) held no ear photo. Candidate
  for a later pass.
- `h-rpi-rp-care`: none. An expiratory CT of tracheal collapse would teach; not found in the time cap.
- `h-rpi-igg4`: none. A storiform fibrosis slide would teach; not searched in the time cap.
- `h-rpi-panc`: picture `b-rpi-panc-ct` after `b-rpi-panc-table` (picture pass 18 Dec): non-contrast CT, axial and
  coronal, of a diffuse smooth sausage-shaped pancreas (PMC13332842 Fig 1, CC BY 4.0, 750 x 393, no face, no brand).
  Not used in `panc-chronic` (sha256 checked).
- `h-rpi-treat`: none.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| sausage-pancreas-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13332842.1/cureus-0018-00000110250-i01.jpg | Sausage-shaped pancreas on non-contrast CT in autoimmune pancreatitis (Figure 1) | CT: Cureus 2026;18(6):e110250, CC BY 4.0, via PMC | 59be56ee76faa9c1af957898c4172bfe04b6686f57f534c7b2e659edece55f21 |

## Verify

- RP: share with an associated disease (up to a third); auricular chondritis spares the lobule; airway disease the
  main cause of death; McAdam 1976 criteria list (3 of 6).
- RP treatment: prednisolone 0.5 to 1 mg/kg; dapsone, colchicine, NSAIDs for mild disease; TNF inhibitors and
  tocilizumab in refractory disease (case series level).
- VEXAS share among men with RP onset after 50 ("a large share": no figure given).
- 2019 ACR/EULAR IgG4-RD criteria: threshold 20 points; exclusion items listed (fever, steroid non-response, ANCA,
  disease-specific antibodies, cryoglobulins, uninvestigated mass, granulomas, necrotising vasculitis, neutrophils).
- Serum IgG4 normal in about a third of active disease; above 5 times normal highly specific.
- Steroid dose 0.6 mg/kg (30 to 40 mg) for 2 to 4 weeks, taper about 3 months (2015 consensus says 3 to 6 months).
- Relapse in about half; rituximab 1 g twice 2 weeks apart; inebilizumab MITIGATE trial (NEJM 2024/25) and US
  approval in 2025.
- India block: named Indian AIP and IgG4-RD series (AIIMS, PGIMER) not checked; ICMR G6PD data source wording.
- Consistency: AIP statements match `panc-chronic` (IgG4 above twice normal, EUS tissue before steroids, re-image
  at 2 weeks).

### Reviewer check (17 Dec 2026, separate agent)

- Trimmed 26 to 24 blocks: the VEXAS pearl was folded into `b-rpi-rp-treat` and the serum IgG4 pearl into
  `b-rpi-criteria` (cards re-pointed). The question spacing rule still holds (q-rpi-airway sits under
  `b-rpi-rp-treat`, which it does not teach; q-rpi-gland under `b-rpi-criteria`, likewise). The steroid pearl could
  not go: q-rpi-relapse would then sit under `b-rpi-treat`, which it teaches.
- Fixed: VEXAS share. Ferrada et al. (Arthritis Rheumatol 2021) and the French/NIH VEXAS-RP comparison (PMC9315905:
  96% male, median age 66, versus 30% male, 44 years in idiopathic RP) support "a minority of RP, nearly all men
  with onset after about 50", not "a large share".
- Fixed: steroid taper. The pooled review (PMC4937924) cites 0.6 mg/kg for 2 to 4 weeks, North American taper to stop
  over 2 to 3 months, Japanese low-dose maintenance; relapse 33% pooled, up to half in longer series ("a third to a
  half").
- Fixed: serum IgG4 "normal in about a third" was not confirmable as one figure (Carruthers, Ann Rheum Dis 2015: 10%
  normal in that cohort; other series up to half); now "a substantial share". Above 5 times normal scores highest in
  the 2019 criteria (confirmed).
- Confirmed: 2019 ACR/EULAR threshold 20 points, entry, exclusions as listed (Wallace, Ann Rheum Dis 2020).
- Confirmed: inebilizumab, MITIGATE (Stone, NEJM 2025;392:1168-77), flare 10% versus 60% at 1 year (HR 0.13); FDA
  approval 3 April 2025. Rituximab 1 g twice (Carruthers trial).
- Confirmed: McAdam 1976 (3 of 6); lobule sparing; association in up to a third; airway the classic cause of death.
- Fixed: "cholangiocarcinoma common in north India" (only gallbladder cancer is); India sources now Noor et al., JOP
  2010 (PGIMER, 5 AIP patients, 4 men, 48 to 60 years) and Mukherjee et al., IJMR 2015 (ICMR-NIIH G6PD data).
- Consistency: AIP statements agree with `panc-chronic` (IgG4 above twice normal, EUS tissue before steroids) and
  `pancca-adenocarcinoma`.
