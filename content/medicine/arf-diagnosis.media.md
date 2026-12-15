# Media plan: acute rheumatic fever, cause, features and the Jones criteria (ARF topic 1 of 2)

Harrison's 21e ch. 359 (pp. 2766-2770). One picture placed, no video, one active lesson (the chapter's only one:
applying the Jones criteria is a counting exercise with traps, and sorting one child's findings teaches it better than
the table).

- `h-arfd-cause`: none. Mechanism and risk factors are short prose; an Aschoff body micrograph would be a nice-to-have
  but none found under CC BY in the time cap.
- `h-arfd-features`: none placed. Erythema marginatum and subcutaneous nodules would teach well; Europe PMC searches
  timed out or returned 503 repeatedly. The one erythema marginatum hit (PMC13417354, adult, atypical infiltrated
  plaques) was rejected as not showing the classic rash. Candidates for a later pass.
- `h-arfd-jones`: none. The criteria are a table; the active lesson `b-arfd-lesson` walks a case.
- `h-arfd-echo`: picture after `b-arfd-doppler` (`b-arfd-mr-jet-image`): colour Doppler MR jet in rheumatic carditis.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| arf-mr-jet-doppler | https://pmc-oa-opendata.s3.amazonaws.com/PMC12954344.1/cureus-0018-00000102784-i03.jpg | Mitral regurgitation jet on colour Doppler in early-onset rheumatic carditis (Figure 3) | Echo: Cureus 2026;18(2):e102784, CC BY 4.0, via PMC | 3221789fb58f452381daac8b15963c9caeb6d38ec4ca3e05c22c3cd2e8ea8f75 |

Original 750 x 304 px, JPEG. Licence: `license_code` "CC BY" in the PMC OA JSON. No face, no brand name; the scanner's
measurement menu shows on the right. Velocity is not visible in the frame (the caption gives the report's value).
Not used in any other note (sha256 grep clean, 15 Dec 2026).

## Drafting notes (builder, 15 Dec 2026)

- `source.pages` is the chapter's whole range; no block-level pages, figure numbers or quotations.
- Scope: cause, pathology, major features, Jones 2015, echo criteria and WHF 2023 stages, latent RHD. Treatment,
  prophylaxis and prevention are in `arf-management`. Valve disease cross-referred in prose to `ms-diagnosis`,
  `ms-management` and `mr-mitral-regurgitation`.

## Verify

1. Latent period 2-3 weeks; first attack ages 5-14, rare under 3, uncommon over 30.
2. "A few per cent at most" of untreated GAS pharyngitis followed by ARF (Harrison gives about 0.3-3%).
3. Frequency column of `b-arfd-major-table`: carditis about half to two thirds; arthritis about three in four; chorea
   1 in 10 to 1 in 3; erythema marginatum under 1 in 20. Values vary between series.
4. Jones 2015 low-risk definition (ARF 2 or fewer per 100,000 school-age children per year, or all-age RHD prevalence 1
   or fewer per 1,000 per year), the thresholds (fever 38.5 / 38.0 °C; ESR 60 / 30; CRP 3.0 mg/dL) and the recurrence
   rule (3 minor).
5. Strep evidence list (ASO / anti-DNase B, culture, rapid antigen test); 2015 statement dropped scarlet fever.
6. WHF Doppler criteria for pathological MR (2 views, 2 cm, 3 m/s, pansystolic) and AR (1 cm); anterior mitral leaflet
   thickness 3 mm or more at age 20 or under. WHF 2023 stage A-D wording and the simplified screening criteria
   (kept qualitative because exact thresholds uncertain).
7. India block: Saxena A et al. Heart 2011 (RHEUMATIC study) figures: about 20.4 per 1,000 on echo vs 0.8 per 1,000 on
   auscultation in Delhi schoolchildren aged 5-15.
8. GOAL trial (Beaton, NEJM 2022): Ugandan children aged 5-17, BPG every 4 weeks for 2 years; WHO 2024
   recommendation for prophylaxis in latent RHD.
9. Chorea latency 1-6 months; chorea alone sufficient (Jones 2015); WHO 2024 endorsement of Jones 2015.
10. Post-streptococcal reactive arthritis onset about 10 days after infection.

## Reviewer checks (15 Dec 2026, separate agent)

- Confirmed: Jones 2015 low-risk definition, thresholds (38.5/38.0 °C; ESR 60/30; CRP 3.0 mg/dL), recurrence 3 minor
  (only after excluding likelier causes), strep evidence list, chorea and indolent carditis may be diagnosed without
  strep evidence (Gewitz, Circulation 2015; CDC ARF clinical guidance). WHO 2024 recommends the Jones criteria
  (strong) and prophylaxis for children and adolescents with latent RHD (strong; adults conditional).
- Fixed: WHF 2023 (Rwebembera, Nat Rev Cardiol 2024) MR jet length is 1.5 cm under 30 kg, 2 cm at 30 kg or more
  (table, card, summary, q-arfd-doppler). Stage text rewritten to Box 7: A = pathological MR/AR without morphology,
  age 20 or under only; B = mild regurgitation plus 1 (≤20 y) or 2 (>20 y) morphological features, or mild MR + AR;
  C = moderate/severe regurgitation, any stenosis, PH or LV dysfunction; D = C plus clinical complications. AMVL
  3/4/5 mm by age confirmed. WHF 2023 drops the term "latent"; text now says WHO 2024 uses it.
- Fixed: q-arfd-recurrence mixed risk columns (polyarthralgia is a high-risk major; 38.4 °C misses the low-risk fever
  cut-off). Now set in Patna with monoarthralgia, fever and CRP = 3 minor.
- Image: caption checked against the article (jet 30 mm, pansystolic, >4 m/s); caption reworded.
- Confirmed: Saxena Heart 2011 20.4 vs 0.8 per 1,000; GOAL (Beaton NEJM 2022) design.
- Not re-checked beyond textbook values: frequency column (item 3), PSRA latency (item 10).
