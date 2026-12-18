# Media plan: oa-knee-hip-hand (topic 1 of 1: Osteoarthritis)

Harrison's 21e ch. 371, pages 2854-2861. 2 pictures placed. The chapter's one active lesson is here (`b-oa-lesson`,
section 4): a 64-year-old woman with CKD walked from clinical diagnosis to core care, safe analgesia, an injection and
referral for replacement.

- `h-oa-what`: none. Risk factors and joint pattern are lists; a schematic of the whole joint would repeat the text.
- `h-oa-diagnose`: two pictures. `b-oa-knee-image`, after the X-ray text: bilateral advanced knee OA with medial joint-space
  loss, osteophytes, sclerosis and varus. Why: the four signs at a glance. `b-oa-gullwing-image`, after `b-oa-hand`: central
  DIP erosions with the gull-wing outline. Why: a favourite exam image, and a contrast with PsA's marginal erosions (in
  `spa-psa-reactive`). A clinical photo of Heberden nodes was searched for; none open and clean was found.
- `h-oa-core`: none. Exercise is better taught by a physiotherapist's video later; none placed now.
- `h-oa-drugs`: the active lesson.
- `h-oa-surgery`: none.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| oa-knee-grade4-varus-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13812970.1/cureus-0018-00000118709-i01.webp | Anteroposterior knee radiographs: grade IV osteoarthritis with medial joint-space loss and varus deformity (Figure 1) | X-ray: Cureus 2026;18(10):e118709, CC BY 4.0, via PMC | cddc8590f07efdfc35ee59129460a005f5eb88e631b729783e64923f85879439 |
| oa-erosive-hand-gullwing-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC9498090.1/diagnostics-12-02134-g009.jpg | Hand X-ray in erosive osteoarthritis: central erosions and seagull appearance of the DIP joints (Figure 9) | X-ray: Diagnostics (Basel) 2022;12(9):2134, CC BY 4.0, via PMC | 659fc3cb61510cff9e54bfee44d7b28a36bbbd25455a9a0bafb63a379248ad10 |

Licences checked in each article's S3 .json (`license_code` "CC BY"). Sizes 1600x900 and 741x916. No faces or brand names
(the knee film has only the panel letters and a small blank side marker). Neither sha256 is used by another note.

## Drafting notes (builder, 15 Dec 2026)

- Own words, from knowledge of the chapter and the named guidelines; no block-level pages.
- Tuning: 9 questions (1, 2, 2, 3, 1 per section), 18 cards (5, 5, 3, 4, 1), 2 pictures, 1 lesson (5 steps, 7 min).
  Warm-up `q-oa-dx`, `q-oa-core`.

## Verify

1. "Each kg lost takes about 4 kg off the knee per step" (Messier, Arthritis Rheum 2005).
2. Pal CP et al. Indian J Orthop 2016: knee OA prevalence "about 28%" (28.7%) in adults over 40; COPCORD India citation.
3. NICE NG226 (2022): clinical diagnosis criteria; do not offer glucosamine, hyaluronic acid, acupuncture; paracetamol and weak
   opioids only short-term infrequent; do not use a scoring tool and do not exclude for age, sex, smoking, comorbidity, obesity
   when referring for replacement; arthroscopic lavage only for true locking.
4. ACR 2019 (Kolasinski): knee clinical criteria; strong against glucosamine, HCQ, bisphosphonates, PRP, stem cells, TNF/IL-1
   blockers; conditional against IA hyaluronic acid; conditional for duloxetine; capsaicin for knee, against for hand.
5. OARSI 2019 (Bannuru): core treatments; position on paracetamol; tai chi and yoga.
6. IDEA trial (Messier, JAMA 2013): 10% weight loss with diet plus exercise; "5% for function".
7. McAlindon, JAMA 2017: triamcinolone every 3 months for 2 years, more cartilage loss, no pain benefit. Steroid injection within
   3 months before arthroplasty and infection risk.
8. PRECISION trial (Nissen, NEJM 2016): celecoxib non-inferior to ibuprofen and naproxen.
9. HERO trial (Kingsbury, Ann Intern Med 2018); GAIT (Clegg, NEJM 2006).
10. EMA 2014 restriction of diacerein (diarrhoea, liver). Steroid-containing unlabelled joint powders in India: find a source or soften.
11. OA synovial fluid "fewer than 2000 white cells per microlitre".

### Reviewer check (15 Dec 2026, different agent)

- Confirmed: 1 (Messier 2005); 3 (NICE NG226 and QS87: no scoring tools; age, sex, smoking, obesity, comorbidity not
  barriers); 4-9; 11. ACR 2019 checked via AFP summary.
- Fixed 2: Pal CP et al., Indian J Orthop 2016;50:518-522 was a five-site all-India community study of adults over 40
  using X-ray (KL grade 2-3), 28.7%, not "symptomatic knee OA in north India". COPCORD source made exact (Chopra A et al.,
  J Assoc Physicians India 2001;49:240-246; OA about 6% of a rural western Indian population).
- Fixed: ACR 2019 conditionally recommends chondroitin for hand OA and acupuncture (NICE against); TENS strong against.
  Table, card and summary now say chondroitin is against for knee and hip; acupuncture shown as contested. Yoga is
  conditional for knee only; tai chi strong for knee and hip.
- Fixed 10: diacerein EMA 2014 confirmed; steroid powders sourced (Pharmacoepidemiol Drug Saf 2000;9:599-602: about 38%
  of 120 alternative-medicine samples in India contained corticosteroids).
