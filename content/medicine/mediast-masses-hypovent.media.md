Covers ch. 295, 296, pages 2200-2203

# Media plan: Mediastinal masses and hypoventilation (grouped topic, Harrison's 21e ch. 295 and 296)

Wave 3 grouped light note. topic.chapter is 295; source.pages stays within ch. 295 (2200-2200). One line per level-1
section: the media it carries, or none and why. 1 picture, no video, no active lesson.

- `h-med-where`: one picture, `b-med-teratoma-image`: chest X-ray and CT of a large prevascular mature teratoma. It
  teaches where the prevascular compartment sits (behind the sternum, in front of the heart) and mass effect on the
  trachea. The thymoma CT already sits in "Myasthenia gravis, Lambert-Eaton syndrome and botulism", so not repeated.
- `h-med-vent`: none. Abdominal paradox would need a video; none searched in the cap.
- `h-med-niv`: none. A bilevel machine photo would show a brand; skipped.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| mediast-teratoma-cxr-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13847126.1/rc9-138-6083-g001.webp | Chest X-ray and CT of a large anterior mediastinal mature teratoma (Figure 1) | Imaging: Int J Surg Case Rep 2026;138(12):6083-6087, CC BY 4.0, via PMC | 5e103d3e49a057128605e2c31056d734121b8b61f6479cf3d4bb805c6eaddc4e |

Licence: `license_code` "CC BY" in PMC13847126.1.json (checked 17 Dec 2026). Original 1300 x 659 px. Found through
OpenAlex (Europe PMC returned 503). No faces, no brand names; a hand-written "R" marker only.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 295 (Disorders of the Mediastinum, page 2200) and ch. 296 (Disorders of Ventilation,
  pages 2201-2203). Original writing; guidelines named only. Only ch. 295 is in book.json.
- Tuning: 3 sections, 21 blocks, 5 questions (2, 1, 2), 9 cards, 1 picture, 0 lessons. Warm-up: `q-med-ebus`,
  `q-med-orthopnoea`.
- Cross-references by exact title, not repeated: "Obstructive sleep apnoea: screen, test and treat" (OHS),
  "Mechanical ventilation: modes, settings, NIV and weaning", "ALS and other motor neuron diseases: diagnose early,
  treat, support breathing and feeding", "Guillain-Barré syndrome, CIDP and other immune neuropathies",
  "Diagnosing tuberculosis, active and latent", "Sarcoidosis: presentation, chest stages and making the diagnosis",
  "Testicular cancer: germ cell tumours, markers, IGCCCG risk and BEP" (in a question reference).

## Verify

1. ITMIG 2014 three compartments: prevascular, visceral, paravertebral.
2. AFP is never raised by pure seminoma; a markedly raised AFP with a mediastinal mass allows treatment without biopsy.
3. Suspected encapsulated thymoma resected without percutaneous biopsy (NCCN thymoma; risk of capsular seeding).
4. Lymphoma needs core or excisional biopsy, not FNA.
5. Supine FVC fall over about 20% (some sources 25%) for diaphragm weakness.
6. Home NIV criteria in neuromuscular disease: PaCO2 45 or more, nocturnal SpO2 88% or less for 5 minutes, FVC below
   50%, MIP below 60 cm H2O (US CMS criteria; ERS 2019).
7. GBS intubation "20-30-40" rule: FVC below 20 mL/kg, MIP weaker than -30 cm H2O, MEP below 40 cm H2O.
8. OHS definition (ATS 2019): BMI 30 or more, awake PaCO2 45 mmHg or more, other causes excluded.
9. Joint ICS/ISCCM/NCCP NIV guideline: Chawla R et al., Indian J Crit Care Med 2020 (check exact author list and
   that it covers home continuation).
10. India: EBUS-TBNA yield for TB in Indian series (Madan, Mohan et al.); extramedullary haematopoiesis in
    thalassaemia as a paravertebral mass.

## Review (reviewer agent, 17 Dec 2026)

Picture looked at (downloaded again, sha256 matches, 1300 x 659, CC BY in PMC13847126.1.json). FIXED: the trachea is not visibly deviated on the X-ray, and the case report is about SVC compression; "tracheal deviation" removed from alt, long description, caption and title (title above updated; it is not reused elsewhere). Long description now notes the external cable line across the lower chest. A finger tip is at the top-left corner, no face.

Verify list checked:
1-4. Confirmed (ITMIG 2014; NCCN germ cell and thymic tumours).
5. Kept "about 20%" (ATS/ERS respiratory muscle statement; 25% used by some).
6. Confirmed: CMS criteria (PaCO2 45 or more, SpO2 88% or less for 5 minutes, FVC below 50% or MIP below 60 cm H2O).
7. Confirmed (20/30/40 rule, Lawn 2001).
8. Confirmed (ATS 2019 OHS guideline); consistent with "Obstructive sleep apnoea: screen, test and treat" (BMI 30, awake PaCO2 45).
9. FIXED. The 2020 guideline is ISCCM only (Chawla R et al., Indian J Crit Care Med 2020;24(Suppl 1):S61-S81), not a joint ICS/NCCP document, and it does not recommend home continuation; it lists prerequisites (caregiver training, round-the-clock technical support) before discharge on NIV. Guideline name, india block, source and question reference corrected.
10. Kept as written.
