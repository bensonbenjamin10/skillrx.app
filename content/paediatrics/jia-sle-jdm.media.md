# Media plan: Swollen joints, lupus and dermatomyositis in children

- `h-jia-joint`: none. Patterns and red flags are a table and an algorithm.
- `h-jia-jia`: none. Types, treatment and doses are tables.
- `h-jia-lupus`: none. Criteria weights and treatment are tables.
- `h-jia-muscle`: none. No pictures in this set; faces of children are never used.

## Coverage map

- Evaluation of suspected rheumatic disease (194): `b-jia-def`, `b-jia-dd`, `b-jia-steps`
- Treatment of rheumatic diseases (195): `b-jia-treat`, `b-jia-drugs`, `b-jia-steroid`, `b-jia-safe`
- JIA (196): `b-jia-what` to `b-jia-drugs`; spondyloarthritis (197): `b-jia-types`, `b-jia-heel`
- Reactive and postinfectious arthritis (198): `b-jia-dd`
- Lupus and neonatal lupus (199): `b-jia-sle` to `b-jia-neo`; Sjogren (203): `b-jia-other`
- JDM (200): `b-jia-jdm` to `b-jia-jdmrx`; scleroderma and Raynaud (201): `b-jia-ssc`
- MAS (207): `b-jia-mas`, `b-jia-mastab`, `b-jia-mascase`
- Pain conditions (211, 212): `b-jia-grow`, `b-jia-pain`; miscellaneous (213): last row of `b-jia-pain`
- Left out: septic arthritis treatment (staph-strep-skin-bone), rheumatic fever (rhd-arf-endocarditis), HLH regimens (lymphoma-histiocytosis), nephritis pathology (gn-haematuria-iga-hsp)

## Verify

Confirmed while building:
- ACR 2026 JIA guideline summary (approved 20 Feb 2026; the society's PDF read): order of treatment by type, no oral steroid in non-systemic JIA, oral methotrexate preferred, monitoring, uveitis screening and drugs.
- High, low and moderate uveitis risk and 6 to 12 month interval: ACR 2019 text, PMC6777949. Etanercept poor for uveitis: PMC13271569.
- IAP STG 2022 JIA (on disk): definition, ILAR table, NSAID, methotrexate, sulfasalazine and biologic doses, triple therapy, bridge steroid, triamcinolone acetonide in India.
- IAP STG 2022 lupus (on disk): prednisolone, pulse, azathioprine, mycophenolate, cyclophosphamide, belimumab, vaccines, drug-induced and neonatal lupus. Hydroxychloroquine 5 mg/kg, maximum 400 mg: BSR 2026, PMC13290301 (IAP prints 4 to 6 mg/kg, same maximum).
- MAS 2016 cut-offs: PMC13745799, PMC13570798. Pulse 30 mg/kg in MAS: PMC13842981.
- JDM: methotrexate 15 to 20 mg/m2, maximum 40 mg (SHARE, PMC5284351); methylprednisolone 15 to 30 mg/kg, maximum 1 g, prednisolone 1 to 2 mg/kg (PMC8369654).
- Heart block 1 to 2%, recurrence 18% falling to 7.4% with hydroxychloroquine: PMC13034648, PMC12923472.
- Joint injection doses: PMC12671880 (hexacetonide), PMC12537765 (acetonide 1 to 2 mg/kg, maximum 80 mg in a knee).
- Growing pains: IAP STG 2022 (it lists night waking as a red flag, though pain is often at night; the note uses pain into the morning).

Older rule changed: ACR 2019 and 2021 let polyarthritis start on an NSAID and preferred methotrexate by injection; 2026 does not. IAP 2022 still prefers injection above 12.5 mg.

Reviewer (26 Dec 2026):
- Confirmed: methotrexate 10 to 15 mg/m2, maximum 25 mg (PMC13623998, prints 20 to 25 mg); prednisolone in JDM maximum 60 to 80 mg and IVIG 2 g/kg monthly (PMC8369654); methotrexate 40 mg ceiling in JDM only (PMC5284351); methotrexate 15 mg/m2 with steroid for 3 months in morphoea (SHARE, PMC6691928); ACR 2026 text read again (drug order, monitoring, uveitis, MAS); lupus doses against IAP 2022.
- Corrected: post-streptococcal arthritis "within about 10 days" to 7 to 10 days, rheumatic fever 10 to 28 (PMC10998709, PMC10920276); neonatal rash gone "by 6 to 8 months" to 6 months, a year at the latest (PMC11899241); lupus criteria need one clinical item; hydroxychloroquine eye check yearly (ACR 2026 for JIA).
- Added: cyclophosphamide maximum 1.2 g (PMC11740589); paracetamol maximum 1 g; block `b-jia-course` (leg length, jaw, growth: PMC13749398).
- UNCHECKED: block forming at 16 to 26 weeks; 4 weeks between a live vaccine and strong immunosuppression; price of TNF blockers in India; stepping up at 3 months; no ceiling found for IVIG in JDM. All are standard teaching.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-jia-knee-us | https://pmc-oa-opendata.s3.amazonaws.com/PMC12883735.1/fped-13-1759370-g002.jpg | Knee ultrasound in juvenile idiopathic arthritis: thick synovium with blood flow (Figure 2) | Ultrasound: Front Pediatr 2026;13:1759370, CC BY 4.0, via PMC | a60dfde0df4d377ea5ac994fc6ec9af218cf845f43cf23e34932e22566b36783 | after `b-jia-types`: Synovitis on ultrasound: thick lining with flow, and where to put the probe |
| paed-jia-uveitis-synechiae | https://pmc-oa-opendata.s3.amazonaws.com/PMC13113555.1/biomolecules-16-00534-g001.jpg | Slit lamp views of posterior synechiae in JIA-associated and ANA-positive uveitis (Figure 1) | Photo: Biomolecules 2026;16(4):534, CC BY 4.0, via PMC | e48e1360d834e0c51520f9b882a60b12248bb23526aaa46854dc05164d54861c | after `b-jia-uveitis`: The silent damage that three-monthly slit lamp checks prevent |
| paed-gottron-hands | in library | Gottron papules over the finger joints in dermatomyositis (Figure 2) | Photo: Cureus 2026;18(5):e109270, CC BY 4.0, via PMC | 50a0b90146793cafd612f0b56bf139074c820bd1df6506f232436bf1a307e5b3 | after `b-jia-jdm`: The hand sign of dermatomyositis on brown skin |
| paed-jdm-nailfold | https://pmc-oa-opendata.s3.amazonaws.com/PMC13779680.1/ar-41-4-263_f003.webp | Nailfold capillaroscopy in juvenile dermatomyositis, normal to late stage (Figure 3) | Photo: Arch Rheumatol 2026;41(4):263-78, CC BY 4.0, via PMC | cf3e761575aa5cf12b11f6392a460988df8ff7d6f6b6d13f69b83252daafaca0 | after `b-jia-jdmtest`: How nailfold loops change from normal to late disease |
