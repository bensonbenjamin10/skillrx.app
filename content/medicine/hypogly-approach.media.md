# Media plan: hypogly-approach (Harrison's 21e ch. 406, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture placed.
This topic holds chapter 406's one active lesson (`b-hypogly-lesson`, fits in a fasting young woman: Whipple's triad,
the supervised fast, reading the panel, localising and MEN1).

- `h-hypogly-what`: none. Defences and symptoms are a sequence of thresholds and a two-row table; no photograph or
  scan shows them better.
- `h-hypogly-dm`: none. Treatment is doses and steps; the risk factors are a table.
- `h-hypogly-causes`: none. The causes are a list of mechanisms; no single image teaches them.
- `h-hypogly-workup`: one picture, `b-hypogly-ct-image`, after `b-hypogly-localise`: contrast CT showing a small
  enhancing insulinoma in the pancreatic body, invisible on the plain slice. Why: it shows why the arterial phase matters
  and how small these tumours are. Plus the active lesson.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| insulinoma-pancreas-body-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13634191.1/omag188f1.webp | Contrast CT of an insulinoma in the body of the pancreas (Figure 1) | CT: Oxf Med Case Reports 2026;2026(10):omag188, CC BY 4.0, via PMC | 5da58e85b1bb2a7e97cdd80ecfd4aa1f7f3668689053c7968731dbefe270ebbb |

1600 × 681 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Source caption: "Abdominal CT with
contrast axial image (A) non contrast ... (B) contrast enhanced image ... homogenously enhanced mass measuring 1.7 by
1.3 cm at the body of the pancreas." Green circle marks the lesion; no brand names or faces.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 406, `source.pages` 3129-3134 (whole chapter). Own words; no block pages or figure refs.
- One topic for a 6-page chapter. Diabetic hypoglycaemia is kept short and points to dm-type2-treatment, whose
  levels, glucagon doses and sulfonylurea trap it matches.
- Tuning: 4 sections, 42 blocks, 7 questions (at most 3 per section), 17 cards (at most 5 per section), 1 picture,
  1 lesson of 4 steps and 6 minutes. Warm-up: `q-hypogly-whipple`, `q-hypogly-factitious`, each re-asked after its last
  teaching block. Aliases avoid the printed title "Hypoglycemia".

## Verify

1. Counterregulatory thresholds (insulin falls about 80, glucagon and adrenaline 65 to 70, symptoms about 55, cognition
   below 50 mg/dL) as in Cryer's scheme.
2. Endocrine Society 2009 cut-offs: insulin 3 µU/mL, C-peptide 0.6 ng/mL (0.2 nmol/L), proinsulin 5 pmol/L,
   beta-hydroxybutyrate 2.7 mmol/L, glucagon rise 25 mg/dL; fast ends at glucose below 45 mg/dL with symptoms, or 55
   with prior documented triad, or 72 hours.
3. "About two-thirds of insulinomas within 24 hours, almost all by 48 hours" (older series; some cite 95% by 48 h).
4. ADA 2026 wording: glucagon for all on insulin or at high risk of level 2 or 3; CGM time below 70 under 4% and below
   54 under 1%; intranasal glucagon 3 mg; dasiglucagon named.
5. Insulinoma incidence 1 to 4 per million per year; 5 to 10% with MEN1; about 10% malignant.
6. 68Ga-exendin-4 PET as named in ENETS 2023; EUS-guided radiofrequency ablation as an option for unfit patients.
7. India block: RSSDI 2022 preference for gliclazide or glimepiride over glibenclamide; NCVBDC malaria guideline asks
   for glucose monitoring in severe malaria on quinine (stated generally; artesunate is first line).
8. Insulin autoimmune syndrome linked with methimazole and alpha-lipoic acid, commoner in East Asians (HLA-DR4).
9. OGTT: "up to a tenth of healthy people dip low" stated loosely; check or soften.

## Review (reviewer agent, 15 Dec 2026)

- Confirmed: Endocrine Society 2009 cut-offs and fast-end rules (items 2); ADA 2026 section 6 (Diabetes Care 2026;49 Suppl 1:S132): levels 1-3, CGM TBR <4% below 70 and <1% below 54, Rec 6.16 glucagon "for all individuals taking insulin or at high risk for hypoglycemia" (text fixed: it said "level 2 or 3"); several weeks of avoidance restores awareness.
- Fixed: removed the learner-visible "see Verify" note; fast yield now "about two-thirds by 24 h, over 90% by 48 h" (Hirshberg 2000: 67% / 93% / 99% at 24/48/72 h).
- Left as written (standard teaching, not re-verified online): items 1, 5, 6, 7, 8, 9.
