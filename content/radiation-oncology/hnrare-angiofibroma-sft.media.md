# Media plan: hnrare-angiofibroma-sft (topic 2 of 3, chapter 54 Unusual Nonepithelial Tumors of the Head and Neck, Perez & Brady 8e)

Coverage map for the whole chapter: see hnrare-mucosal-melanoma.media.md.

## Media per section

- `h-jna-dx`: one picture placed (b-jna-img-hm, Holman-Miller sign on axial CT). Also considered: CT of a widened vidian canal (PMC13163268 Fig 2, 722x349) and an external carotid angiogram (Fig 5, 723x244); not used (low height, less teaching value).
- `h-jna-tx`: none placed. Wanted later: a CC BY IMRT or proton plan for JNA showing the pterygopalatine fossa CTV.
- `h-sft`: none placed. Wanted later: a CC BY MRI of sinonasal SFT with flow voids.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| jna-holman-miller-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13099449.1/gr1.jpg | Holman-Miller (antral) sign of juvenile nasopharyngeal angiofibroma on axial CT (Figure 1) | Scan: Radiol Case Rep 2026;21(7):2777-81, CC BY 4.0, via PMC | 8f3691bed0ea1f752176ac854024f8458214023a98665908b30b231f38e283de |

Licence: PMC13099449.1.json license_code "CC BY". Size 666x664. Looked at it: an axial CT photographed from a screen (some moiré), arrow on the bowed posterior maxillary wall; no faces or brand names. The source caption calls it non-contrast; the alt text describes only what is visible.

## Verify

1. JNA epidemiology: median 15, range 9-30, girls under 4% (8e); androgen receptors 75% (Hwang, 8e); FAP 25-fold (Giardiello 1993, general knowledge).
2. 72-patient imaging series: sphenoid invasion 60%, 93% of recurrences (8e); intracranial about 20% (8e).
3. Radkowski stage definitions (from memory of Radkowski 1996; check wording of IIA to IIC).
4. UPMC staging (Snyderman 2010) adds residual vascularity: general knowledge.
5. Embolisation timing 24-72 h: general practice.
6. Dose: 36 Gy at 1.8 Gy; Florida (Amdur 2011) LC 77% below 32 Gy vs 91% at 35-36 Gy; PMH (Cummings) 30-35 Gy in 14-16 fractions, 80%; regression 50% at 12 months, 23% at 24 months; 1/33 CR recurred (all 8e). CTV margin: 8e text says 5-10 mm, Table 54.13 says 10 mm; note says "about 1 cm (5 to 10 mm)". PTV 3 mm (Table 54.13); the Figure 54.17 caption says CTV + 1 mm.
7. Second cancers 2 of 55 (Cummings, BCC and thyroid, 13 and 14 years).
8. SFT: WHO 2020 soft tissue and WHO CNS5 2021 nomenclature; NAB2::STAT6. Demicco 2017 risk model thresholds (age 55, mitoses 4/10 HPF, necrosis): check exact cut-offs. The 8e text says ">4 per high-power field"; likely per 10 HPF.
9. SFT SEER series 121 cases DSS 84%/79%/69% at 5/10/20 years (8e); Bishop 31 patients median 58 Gy, LC 100% (8e); Staples >55 Gy (8e).
10. SFT chemotherapy: the 8e text says doxorubicin gives CR/PR in 50%; modern series report much lower response; the note says "modest, lower than the 8e text suggests". Pazopanib (Martin-Broto, Lancet Oncol 2019) and sunitinib: general knowledge. Temozolomide-bevacizumab 11/14 PR (Park 2011, 8e).
11. ELST: 66 Gy or more to gross disease (8e).
12. India block: Mishra 2016 Am J Otolaryngol (KGMU Lucknow) JNA recurrence time trends; citation from memory, confirm.

## Reviewer check (22 Dec 2026)

- Radkowski (Verify 3): checked against a tabulated reproduction (PMC5288123) of Radkowski 1996: IIA medial pterygopalatine fossa, IIB full fossa with forward bowing of the posterior maxillary wall, IIC infratemporal fossa, cheek or behind the pterygoid plates, IIIA minimal skull base/intracranial, IIIB extensive intracranial with or without cavernous sinus. Rows IIA, IIB, IIIA reworded to match.
- Demicco (Verify 8): Mod Pathol 2017 modified model confirmed (nature.com/articles/modpathol201754): age 55 or more 1; size <5/5-<10/10-<15/15+ cm 0-3; mitoses 0, 1-3, 4+ per 10 HPF 0-2; necrosis 10% or more 1; low 0-3, intermediate 4-5, high 6-7. The 8e "over 4 per high-power field" is per 10 HPF in current models. b-sft-risk and c-sft-risk now give the full scoring. q-sft-port said "high risk" for a tumour scoring 5 (intermediate): stem and explanation fixed (necrosis now stated as about a fifth, score worked out).
- Mishra 2016 (Verify 12): the India block said recurrence fell as endoscopic surgery with embolisation replaced open surgery. Not supported: the Am J Otolaryngol 2016;37(3) 4-decade series (341 patients) found about 18% recurrence with no change across decades, mostly transpalatal surgery without embolisation, 95% of recurrences within 24 months (entokey abstract; author list not visible there, so cited by title). The confirmed Mishra A, Mishra SC paper is J Laryngol Otol 2016;130(4):363-8 (KGMU Lucknow, 701 cases 1958-2013, rising incidence). India block rewritten and sources corrected.
