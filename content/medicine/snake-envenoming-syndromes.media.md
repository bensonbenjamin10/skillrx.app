# Media plan: snakebite in India, the big four, the syndromes and the 20WBCT (topic 1 of 3, Harrison's 21e ch. 460)

One line per level-1 section: the media it carries, or none and why. 1 picture placed, no video, no active lesson
(the chapter's one lesson is in `snake-asv-treatment`).

- `h-snake-who`: none. Photographs of the four snakes were wanted for recognition, but the note teaches that
  treatment follows the syndrome, not the snake, and the open-licence panel found (PMC13271475 Fig 1, PLoS NTD 2026,
  CC BY) pairs a flying snake and a rat snake with a saw-scaled viper and a cobra at small size, not the krait and
  wolf snake comparison that would teach. Not placed.
- `h-snake-syndromes`: one picture. `b-snake-local-image` after `b-snake-syndromes-table`: swelling and blistering of
  the dorsum of a bitten hand with the bite marked. Teaches what severe local envenoming looks like, an ASV indication.
- `h-snake-firstaid`: none. First aid is a list of actions; a photograph of a tourniquet or a splint is decorative.
- `h-snake-20wbct`: none placed. A photograph of a clotted beside an unclotted 20WBCT tube was wanted. Europe PMC
  searches for "20WBCT" and "whole blood clotting test" returned only charts and flow diagrams (PMC13004501,
  PMC12716685, PMC13673363). A Decode-style redraw of two tilted tubes would serve; listed for the content head.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| snake-local-envenoming-hand | https://pmc-oa-opendata.s3.amazonaws.com/PMC13645337.1/cureus-0018-00000115910-i01.webp | Swelling and blistering of the hand at a snakebite site (Figure 1) | Photo: Cureus 2026;18(9):e115910, CC BY 4.0, via PMC | 66917170d9d89baa43d4ee70394de9b4b14abdf2d94a5df99dc3ece0653166eb |

Licence read from the PMC open-data JSON for PMC13645337.1 (`license_code` "CC BY"). WebP, 1600 x 1277 px; the back
of a hand only, no face, no brand name. The sha256 appears in no other note (grep of content/medicine, 15 Dec 2026).
Source article: "Effect of Delayed Presentation on the Prognosis of Snakebite Victims at a Tertiary Care Hospital",
Cureus 2026. The article does not name the snake, so the caption does not either.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 460, pages 3596 to 3607 (whole chapter range). Original writing; guidelines named only.
- Tuning: 4 sections, 35 blocks, 7 questions (2, 2, 1, 2), 17 cards (5, 5, 3, 4), 1 picture. Warm-up:
  `q-snake-krait`, `q-snake-20wbct`.
- Scope: ASV indications, dosing, reactions, neostigmine, ventilation, AKI care and the limb are in
  `snake-asv-treatment`; sea snakes in `snake-marine-envenomation`. Consistent with `acute-kidney-injury`
  (`b-aki-snake-trap`: big four, repeat 20WBCT, hump-nosed pit viper not covered).

## Verify

1. Million Death Study figure: about 58,000 snakebite deaths a year in India, 2000 to 2019 (Suraweera et al,
   eLife 2020).
2. WHO listing of snakebite envenoming as a category A NTD in June 2017, and the 2019 strategy target of halving
   deaths and disability by 2030.
3. NAPSE: launched by MoHFW in 2024 (March?), its target and pillars; the Centre's advisory to states (2024) to make
   snakebite notifiable under state public health acts.
4. Big four venom mechanisms: Russell's viper factor X and V activators, Echis prothrombin activator, beta-bungarotoxin
   presynaptic phospholipase.
5. Species not covered by Indian polyvalent ASV: hump-nosed pit viper, king cobra, north-eastern kraits, Sochurek's
   saw-scaled viper, green pit vipers; that ASV venom is sourced from the Irula cooperative in Tamil Nadu (implied).
6. Krait: hyponatraemia reported in some series; early-morning abdominal pain.
7. Russell's viper: AKI as the leading cause of hospital death; hypopituitarism months later; neurotoxic signs in
   some regions.
8. First aid "Do it RIGHT" wording, and the protocol's statement that pressure immobilisation is not advised routinely
   in India.
9. 20WBCT repeat schedule: half-hourly for the first 3 hours, then hourly (for how long), and 6 hours after ASV.
10. Neutrophil leucocytosis as a marker of significant envenoming.
11. Picture: that the caption and alt text match what the photograph shows (blistered dorsum, bite between knuckles).

## Reviewer checks (15 Dec 2026)

- Confirmed: NAPSE launched by MoHFW in March 2024, target to halve deaths by 2030 (PIB release PRID 2013803; NCDC
  NAPSE PDF); Centre's advisory of November 2024 to make snakebite notifiable. Million Death Study about 58,000 a year
  (Suraweera et al, eLife 2020). WHO NTD listing June 2017 and 2019 strategy. Venom mechanisms and 20WBCT technique.
- Fixed: "Do it RIGHT" G is "Get to Hospital" (mnemonic and card).
- Fixed: 20WBCT repeat schedule. The MoHFW STG (2016) says hourly for 3 hours then 6-hourly for 24 hours; other Indian
  and WHO texts say half-hourly then hourly. Text now states that guidance varies; question 6 explanation softened.
- Not changed: pressure immobilisation not routine in India (STG allows it only by trained personnel in a narrow
  window).
