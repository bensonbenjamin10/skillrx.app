# Media plan: head injury, GCS, CT rules, concussion and severe TBI (topic 1 of 1)

Harrison's 21e ch. 443 (pp. 3456-3461). 1 picture placed, no video, one active lesson (`b-tbi-lesson`, closing
`h-tbi-ct`): scoring the GCS, sorting findings into the Canadian CT Head Rule's groups and acting on a herniating
extradural haematoma are decisions a learner should practise, not only read.

- `h-tbi-grade`: one picture. `b-tbi-edh-image` after `b-tbi-lesions`: non-contrast CT, biconvex extradural
  haematoma with mass effect. Teaches the lens shape that separates it from a subdural crescent. A matching acute
  subdural CT would complete the pair (searched; none chosen within the cap).
- `h-tbi-ct`: none besides the lesson. The rule is a table; a picture of Battle sign or raccoon eyes shows a face or
  identifiable features (rejected by rule).
- `h-tbi-concussion`: none. Return-to-play is a staged table; a sports photo would be decorative.
- `h-tbi-severe`: none. BTF numbers are a table; ICP tiers live in neuroicu-brain-and-nerves (not repeated).

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| extradural-haematoma-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12994094.1/cureus-0018-00000103641-i01.jpg | Extradural haematoma with air foci and mass effect on non-contrast CT (Figure 1) | CT: Cureus 2026;18(2):e103641, CC BY 4.0, via PMC | f94a807bbcd65d163d1cb232b027bd62727e73cea61b666d8eecae67215b4e5e |

Licence read from the PMC open-data JSON: `license_code` "CC BY". Size 750 x 556 (JPEG). No face, no brand name. Not
already in another note (sha256 grep, 17 Dec). Europe PMC returned 503; found through OpenAlex. Article: left
occipitoparietal EDH with air foci after a domestic pressure-cooker blast (an Indian report); the caption says
"blast injury" and "open fracture" (air in an EDH implies a breach; reviewer to confirm against the article text).

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 443, pages 3456 to 3461 (whole chapter). Original writing; guidelines by name only.
- Tuning: 4 sections, 38 blocks, 9 questions (2, 2, 2, 3), 17 cards (5, 3, 4, 5), 1 picture, 1 lesson (4 steps,
  5 minutes).
- Not repeated here: ICP tiers, hyperosmolar doses, brain death (neuroicu-brain-and-nerves); spinal cord injury.

## Verify

1. Canadian CT Head Rule wording (Stiell, Lancet 2001;357:1391-6): inclusion (GCS 13-15 with LOC, amnesia or
   disorientation; age 16+), exclusions, high and medium risk items.
2. NICE NG232 (2023): CT within 8 hours for anyone on anticoagulant (not antiplatelet alone); wording "many centres
   include dual antiplatelets" is general.
3. GCS 2014 terminology (to sound, to pressure; normal vs abnormal flexion).
4. "One episode of hypoxia or hypotension roughly doubles mortality" (Chesnut 1993 / TCDB).
5. BTF 4th edition 2016: SBP thresholds by age, ICP 22 mmHg, CPP 60 to 70, prophylactic hyperventilation and
   hypothermia not recommended, steroids not recommended, phenytoin 7 days, craniectomy at least 12 x 15 cm, DECRA.
   Glucose range 140 to 180 mg/dL is a general neuro-ICU target, not a BTF recommendation.
6. CRASH-3 (Lancet 2019;394:1713-23): eligibility (within 3 h, GCS 12 or less or any intracranial bleed on CT, no
   major extracranial bleeding), benefit in mild-moderate, none with GCS 3 or bilateral unreactive pupils; dosing.
   CRASH (Lancet 2004;364:1321-8) about 10,000 patients.
7. Amsterdam 2022 consensus (Br J Sports Med 2023): 24 to 48 h relative rest, return-to-sport steps and heart-rate
   bands (55%, 70%), persisting symptoms beyond 4 weeks; SCAT6 and Child SCAT6 (ages 8 to 12); recovery "most adults
   2 weeks, children 4 weeks".
8. RESCUE-ICP (NEJM 2016) and DECRA (NEJM 2011) summaries.
9. India: MoRTH Road Accidents in India 2022 (4,61,312 crashes; 1,68,491 deaths; two-wheelers the largest share);
   Gururaj 2002 (Neurol Res 2002;24:24-8) share of TBI from road crashes "about half or more"; MV (Amendment) Act 2019
   helmet and Good Samaritan provisions; the 2025 cashless treatment scheme (wording kept general, no amount).
10. Lesson: EDH 20 mm with 6 mm shift needs evacuation regardless of GCS (BTF surgical guideline 2006: volume over
    30 mL, or thickness 15 mm and shift 5 mm with GCS under 9 and anisocoria; reviewer to check the wording
    "whatever the GCS").

## Review (reviewer agent, 17 Dec 2026)

Confirmed, no change: Canadian CT Head Rule (inclusion, exclusions, high and medium risk items); GCS 2014 terms;
Chesnut 1993 doubling; BTF 4th ed. numbers (SBP by age, ICP 22, CPP 60-70, no steroids, no prophylactic
hyperventilation or hypothermia, phenytoin 7 days, craniectomy at least 12 x 15 cm, DECRA); CRASH-3 eligibility,
subgroups and dose (Lancet 2019;394:1713-23); CRASH 2004 about 10,000; Amsterdam 2022 (relative rest 24-48 h, six
steps, 55%/70% HR bands, persisting symptoms beyond 4 weeks, SCAT6/Child SCAT6 8-12); RESCUE-ICP; MoRTH 2022 figures;
Gururaj 2002. Consistent with neuroicu-brain-and-nerves (ICP 22, CPP 60-70, hyperventilation as bridge, CRASH).

Fixed:
- NICE NG232 anticoagulants: the guideline (rec 1.5.13) says "consider" a CT within 8 hours, for anticoagulants and
  for antiplatelets other than aspirin alone (NICE rationale page; RCEM position statement Oct 2023). Trap, card,
  summary p-3 and q-tbi-anticoag whyRight now say "consider"; the unsourced "dual antiplatelets" line removed.
- India: the 2025 cashless scheme is now named and specific (Cashless Treatment of Road Accident Victims Scheme, 2025;
  MoRTH notification May 2025; up to Rs 1.5 lakh per victim for the first 7 days; NHA implements; Tribune India
  7 May 2025), with a source added.
- Lesson st-ct: "surgery whatever the GCS" (the BTF rule for volume over 30 mL) replaced by "thicker than 15 mm with
  more than 5 mm shift is past the limits for watching".
- Picture b-tbi-edh-image: licence CC BY re-read, sha256 matches, looked at it. The article does not say "open
  fracture" or "blast injury" in the caption's sense: a 56-year-old struck by a pressure-cooker lid, minimally
  displaced parietal fracture, air foci. Caption corrected; arrows match (solid = air, dotted = compressed ventricle).

Still uncertain: none material.
