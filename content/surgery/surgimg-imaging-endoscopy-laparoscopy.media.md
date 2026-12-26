# Media plan: imaging, endoscopy and minimal access surgery

- `h-im-scan`: none. Scans of each disease sit in the disease notes.
- `h-im-contrast`: none. Rules and doses.
- `h-im-scope`: film `b-im-gas-image` (free gas after colonoscopy).
- `h-im-lap`: photo `b-im-palmer-image` (Veress needle at Palmer's point).
- `h-im-comp`: CT `b-im-hernia-image` (port-site hernia); films `b-im-emph-image` (surgical emphysema after robotic surgery).

## Coverage map

- Chapter 8, choosing imaging, dose, contrast, MRI safety, interventional: `b-im-ask` to `b-im-creat`
- Chapter 9, endoscopy types, preparation, blood thinners, complications: `b-im-scopes` to `b-im-gas-image`
- Chapter 10, physiology, entry, collapse, complications, robotics: `b-im-phys` to `b-im-robot`
- India rules (PCPNDT, AERB, port-site mycobacteria): `b-im-india`
- Left out: imaging of single diseases (their notes), trauma ultrasound (trauma note), ERCP for stones (gallstone note), natural-orifice and single-port surgery (little used)

## Verify

- Checked while building: contrast and eGFR bands, saline below 30 (PMC7525144, ACR and NKF 2020); gadolinium group II (PMC7873723, PMC12953423); doses 0.02, 0.7, about 10 and 14 mSv (PMC13803797, PMC13768762); AERB 20 and 30 mSv (PMC9647650); rectal NSAID 100 mg (PMC12908914); split dose (PMC13182457), within 5 hours and done by 2 hours (PMC12800675); warfarin 5 days, INR under 1.5, last anticoagulant dose 3 days before (PMC13052619); capsule retention (PMC13354532); first Veress pressure under 8 mmHg (PMC4817291); Cochrane 2019 and half of injuries at entry (PMC13285351); gas embolism position (PMC8449495); ROLARR 8.1 and 12.2% (PMC13511077); port-site mycobacteria (PMC11801766, PMC10368301).
- Reviewed 25 Dec 2026. Confirmed: clopidogrel (P2Y12 drugs) 7 days, warfarin 5, direct anticoagulant 3 days, dabigatran 5 days at clearance 30 to 50 (BSG and ESGE 2021, PMC8355884); older and some other reviews still say 5 days for clopidogrel (PMC5198250, PMC13284580). Metformin: ACR 2023 and ESUR 2018 stop at eGFR below 30 or acute kidney injury; US label holds also at 30 to 60, liver disease, alcoholism, heart failure and arterial contrast (UIC drug information summary, 2023; PMC13208808). Post-ERCP pancreatitis 3.5 to 9.7%, ERCP perforation 0.08 to 0.6% (ESGE 2020). Colonoscopy perforation 0.02 to 0.8% diagnostic, 0.15 to 3% therapeutic (PMC12933554).
- Added: dabigatran in kidney disease, ERCP perforation rate, when not to do laparoscopy, other label reasons to hold metformin.
- Pictures: both sha256 values, figures, captions and CC BY 4.0 confirmed; no names or numbers on the films.
- UNCHECKED: saline timing; fatal cancer risk 1 in 2,000 for 10 mSv; bowel injury timing; REAL result (taken from the rectal cancer note).
- Book check 26 Dec 2026 (Bailey & Love 28e ch 8, pp 117-142; ch 9, pp 143-161; ch 10, pp 162-176; entry technique in ch 7, pp 99-103): confirmed CT abdomen about 500 chest films and lifetime cancer risk of 1 in 4,000 to 1 in 2,000 for 5 to 10 mSv, antiplatelet and anticoagulant timings, single antibiotic dose for a feeding tube, bleeding to 14 days, post-polypectomy syndrome, diathermy injuries often missed, Palmer's point, open or closed entry equal; corrected steroid before contrast (needs hours, not for urgent need), shoulder pain to day 3; added sitting time before an erect film, test capsule, heparin bridging and restart times (reviewer: last dose 24 hours before, restart next day, stop when INR in range, BSG/ESGE 2021, PMC8355884), opioid first, retroperitoneal hole after ERCP, burn prevention, port-site bleeding, conversion and clotting fault; book differs on metformin and arterial contrast, Veress pressure (under 10), fascia closure (over 5 mm), ERCP perforation (1.3%), INR printed as under 5. Still open: saline timing, bowel injury days, REAL result (not in these chapters).
- Deepened 26 Dec 2026: introduction, CT phases, contrast spill (extravasation), reasons in every table, Boston scale, Hasson steps, leaving the abdomen, 2 pictures. No old dose, limit or answer key changed.
- New facts, opened: arterial about 25 s and portal venous 70 s (PMC12918634, PMC13858481); 18 to 20 gauge elbow cannula (PMC13362243, PMC13575675); extravasation, raise the limb and cold compress (ACR manual, in PMC13233547; PMC13716790), compartment syndrome (PMC13610768); Boston scale 6 or more with 2 or more a segment (PMC13408277); fascia closed at ports of 10 mm or more, 8 mm hernia on day 11 (PMC10987427).
- For the reviewer, standard teaching not opened: CT of the mother's abdomen usually under 50 mGy to the fetus; ERCP pancreatitis as pain with enzymes over 3 times normal the next day; two clicks of the Veress needle; delayed phase for urine leaks.

## Drawings wanted

- After `b-im-entry`: front of the abdomen with entry points. Labels: umbilicus, Palmer's point 3 cm below the left costal margin in the mid-clavicular line, inferior epigastric vessels, safe side-port zone, camera and working ports in a triangle.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| colonoscopy-perforation-free-gas-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC12134407.1/cureus-0017-00000083481-i03.jpg | Abdominal radiograph with free gas under the right diaphragm after colonoscopy (Figure 3) | X-ray: Cureus 2025;17(5):e83481, CC BY 4.0, via PMC | 0b005a1c342650dedf6c226fe511184f94ba08e448953eed9af978f816962fe2 |
| laparoscopy-surgical-emphysema-cxr | https://pmc-oa-opendata.s3.amazonaws.com/PMC12809611.1/cureus-0017-00000099443-i02.jpg | Chest radiographs before and after robot-assisted surgery: severe subcutaneous emphysema (Figure 2) | X-ray: Cureus 2025;17(12):e99443, CC BY 4.0, via PMC | 59653e99e1c42687c98c9cf3dbd3925a6106fe2bcb054c73b76f88e8e55f77be |
| veress-needle-palmers-point-photo | https://pmc-oa-opendata.s3.amazonaws.com/PMC11782402.1/423_2025_3624_Fig5_HTML.jpg | Veress needle inserted at Palmer's point in the left upper abdomen (Fig 2) | Photo: Langenbecks Arch Surg 2025;410(1):57, CC BY 4.0, via PMC | 4d2d3cfe48d0967478876ce9f6b300b25df5f92da2dd080c1e17e1bcebf20c21 |
| port-site-hernia-8mm-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC10987427.1/40792_2024_1878_Fig3_HTML.jpg | CT of small bowel trapped in an 8 mm port-site hernia after robotic surgery (Fig 3) | CT: Surg Case Rep 2024;10:75, CC BY 4.0, via PMC | 378fa9bf761451636fc3db378338c462d959192c94f7b407a581a1b643a1bea7 |
