# Media plan: Bronchiolitis, croup and the blocked throat

- `h-bce-hear`: none. Signs, doses and comparisons are tables. A steeple sign and a thumb sign film could be added later.
- `h-bce-bron`: none. Signs, doses and comparisons are tables. A steeple sign and a thumb sign film could be added later.
- `h-bce-crp`: none. Signs, doses and comparisons are tables. A steeple sign and a thumb sign film could be added later.
- `h-bce-tox`: none. Signs, doses and comparisons are tables. A steeple sign and a thumb sign film could be added later.

## Coverage map

- Wheezing, bronchiolitis and bronchitis (chapter 439): `b-bce-dx` to `b-bce-heart`; recurrent wheeze is in the asthma note
- Croup, epiglottitis, laryngitis and bacterial tracheitis (chapter 433): `b-bce-croupdx` to `b-bce-upset`, `b-bce-compare`, `b-bce-epi`, `b-bce-deep`, `b-bce-case`
- Parainfluenza, RSV, human metapneumovirus and rhinoviruses (chapters 306, 307, 308, 310): `b-bce-virus`, `b-bce-spread`, `b-bce-prevent`
- Acute pharyngitis (chapter 430): `b-bce-throat`
- Retropharyngeal, parapharyngeal and peritonsillar infection (chapter 432): `b-bce-deep`, `b-bce-rpa`
- Left out: simple laryngitis and acute bronchitis (self-limiting), protracted bacterial bronchitis (named in the asthma note), foreign body and congenital stridor (own note in PLAN.md)

## Verify

Confirmed while building:
- IAP STG 2022 bronchiolitis, croup, epiglottitis and tonsillopharyngitis read: admission and oxygen cut-offs, drugs with no role, palivizumab dose, dexamethasone 0.6 mg/kg at most 8 mg, budesonide 2 mg, adrenaline 0.5 mL/kg at most 5 mL and repeat after 2 hours, ceftriaxone and cefotaxime doses, rifampicin, the comparison table, McIsaac score, amoxicillin and benzathine penicillin.
- NICE NG9 read: oxygen below 90%, or below 92% under 6 weeks or with other illness.
- High flow at 2 L/kg/min: PMC13018767 (review of guidelines).
- Dexamethasone 0.15 against 0.6 mg/kg: PMC13541718 (evidence still underpowered). Adrenaline dose: PMC13553941.
- Three hours of watching after adrenaline, and smaller tube size: Royal Children's Hospital Melbourne croup and upper airway pages read. They allow dexamethasone up to 12 mg in croup; IAP 8 mg is used here.
- Nirsevimab 50 mg under 5 kg and 100 mg from 5 kg: Indian prescribing information (December 2026). High-risk babies only: IAP-ACVIP 2025.
- Neck film 7 mm at C2 and 14 mm at C6, ampicillin-sulbactam 50 mg/kg (at most 2 g), clindamycin 13 mg/kg (at most 900 mg), 24 to 48 hour trial: Children's Healthcare of Atlanta 2019 guideline read.

Reviewer (26 Dec 2026):
- Nirsevimab agrees with `imm-schedule-catchup-aefi` and IAP-ACVIP 2025 table 4: 50 mg under 5 kg, 100 mg from 5 kg. Added the high-risk list and 200 mg in a second season.
- Corrected: RSV vaccine in pregnancy, "check the licence" to "not licensed in India when IAP-ACVIP 2025 was written" (text read). Palivizumab "very preterm" to "before 29 weeks" (IAP).
- Confirmed: cefotaxime 50 mg/kg, at most 2 g a dose (Perth Children's Hospital monograph). Ceftriaxone 2 g added.
- Confirmed: tracheitis, ceftriaxone 50 mg/kg once a day with cloxacillin 25 to 50 mg/kg 6-hourly (MSF clinical guidelines); vancomycin where MRSA is likely, 10 days or more (MSD Manual). Limits of 2 g and 1 g a dose added.
- Atlanta guideline: 50 mg/kg with a limit of 2,000 mg fits the ampicillin part of ampicillin-sulbactam.
- Confirmed: 3 hours of watching after adrenaline (Royal Children's Hospital Melbourne).
- Added: Westley score (PMC12104051; the moderate to severe line differs between papers) and bronchiolitis obliterans.
- UNCHECKED: season of RSV in India (IAP-ACVIP says it is not uniform); peak on days 3 to 5 and cough for 3 weeks; rhinovirus as leading trigger after the first year. Licence of the RSV vaccine in pregnancy after the ACVIP paper.
