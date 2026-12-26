# Media plan: Rehabilitation and disability: head injury, spinal cord, birth palsy of the arm, aids and everyday health

Light note (WRITER.md: few Indian exam questions; PLAN.md does not mark it).

- `h-reh-brain`: none. Tables and one algorithm carry it.
- `h-reh-arm`: none. The table by age carries it.
- `h-reh-life`: none. Aids are a table; no pictures in this set.

## Coverage map

- Traumatic brain injury rehabilitation (750): `b-reh-start` to `b-reh-conc`
- Spinal cord injury and autonomic dysreflexia (751): `b-reh-cord`, `b-reh-cordcare`, `b-reh-ad`, `b-reh-dys`, `b-reh-adprev`
- Birth brachial plexus palsy (753): `b-reh-plex` to `b-reh-pseudo`
- Assistive devices (755): `b-reh-aids`
- Health and wellness with a disability (756): `b-reh-well`, `b-reh-case`, `b-reh-india`
- Bone structure, growth, hormones (746): `b-reh-bone`; the rest is preclinical and left out
- Left out: acute care of head and neck injury (trauma note), spasticity drugs and hips (cerebral palsy note), spina bifida (its own note)

## Verify

Confirmed while building:
- Dysreflexia: rise of 15 mmHg in children, lidocaine jelly, sitting up, bladder then bowel, watch 2 hours, no pressing on the bladder: PMC9473833. Systolic limits 120, 130, 140 by age: PMC13768627.
- Birth palsy: no elbow bending at 3 months as a reason for surgery, grafts before 6 months do best, Horner sign means a poor outlook: PMC11340930.
- Concussion: 24 to 48 hours, six steps of 24 hours: PMC13604428, PMC12738976.
- Oxybutynin 0.2 to 0.6 mg/kg/day, at most 15 mg: agrees with `cns-malform-hydrocephalus-ntd` and `uti-vur-puv`.
- ADIP and UDID: PIB document, December 2025.

Reviewer (26 Dec 2026):
- Confirmed: referral at 1 month, surgery considered at 3 months without biceps (Canadian Paediatric Society). Dysreflexia 120, 130, 140: PMC13768627; 15 mmHg and 2 hours of watching: PMC9473833. RPwD section 31, free education 6 to 18 with a benchmark disability (section text on lawx.in, read through a page summary). ASIA grades: PMC13779153, PMC13189707. 21 disabilities and 40% agree with the intellectual disability and cerebral palsy notes. No conflict found with `neuro-cp-motor-delay` or `autism-adhd-learning`.
- Corrected: ADIP now says 40%, free to Rs 22,500 a month, half cost to Rs 30,000, again after 1 year under 18 (ADIP FAQ, DEPwD). Nitroglycerine never within 24 hours of sildenafil; pulse may be fast in a child (PMC9473833).
- Added: ASIA table (`b-reh-asia`), spinal shock, leg vein clot.
- UNCHECKED (standard teaching): muscle lost for nerve at 12 to 18 months; pressure lift every 15 to 30 minutes; splint marks over 20 minutes; first artificial arm at 6 months; spine film every 6 to 12 months; high calcium in resting teenage boys; grading unreliable under 6 years.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-heterotopic-ossification-hip | https://pmc-oa-opendata.s3.amazonaws.com/PMC10587037.1/12178_2023_9862_Fig2_HTML.jpg | New bone at the left hip after severe brain injury, before and after removal (Fig. 2) | Radiographs: Curr Rev Musculoskelet Med 2023;16(11):514-20, CC BY 4.0, via PMC | 47aaf48bba1641961b342497f5e94963a8cc5b2e0a0d56fa54490ec4b07ad97a | after `b-reh-tbi`: The cause of a stiff hip that stretching will not fix |
| paed-brachial-plexus-birth-injury | https://pmc-oa-opendata.s3.amazonaws.com/PMC11728429.1/jcm-13-07826-g001.jpg | Birth injury of the brachial plexus: position and torn upper roots (Figure 1) | Drawing: J Clin Med 2024;13(24):7826, CC BY 4.0, via PMC | 90e8c517d14464e40ee6adcc289e530e60d20b0f385a28896a24c438064dd083 | after `b-reh-plex`: Links the pull on the neck to the arm that does not move |
| paed-ankle-foot-orthosis-types | https://pmc-oa-opendata.s3.amazonaws.com/PMC9654245.1/ijerph-19-14203-g001.jpg | Five types of ankle-foot orthosis used in cerebral palsy (Figure 1) | Photos: Int J Environ Res Public Health 2022;19(21):14203, CC BY 4.0, via PMC | 1ca17d8446b09f03f7eeb7019c0b9c11a68c55da3f2c5e2239a590c8e7eeb322 | after `b-reh-aids`: Puts a shape to the names on the prescription |
