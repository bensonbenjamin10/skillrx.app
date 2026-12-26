# Media plan: The adolescent visit: growing up, substance use, contraception, pregnancy and STI

- `h-ahc-visit`: none. The visit and the law are a list and a table.
- `h-ahc-self`: none. Counselling text; no picture is suitable.
- `h-ahc-drugs`: none. Clues and first care are a table, with an algorithm.
- `h-ahc-repro`: none. Methods and treatments are tables. No clinical pictures of minors.

## Coverage map

- Physical and social development (150): `b-ahc-stages`; puberty stages are in the puberty note
- Delivery of health care (151): `b-ahc-how`, `b-ahc-law`, `b-ahc-secret`
- Transition to adult care (152): `b-ahc-trans`
- Gender identity (153) and orientation (154): `b-ahc-trg`, `b-ahc-lgb`
- Epidemiology (155): `b-ahc-what`, `b-ahc-india`
- Substance use (157): `b-ahc-scr` to `b-ahc-treat`
- Contraception (160): `b-ahc-meth`, `b-ahc-ec`; pregnancy (161): `b-ahc-preg`, `b-ahc-prisk`; STI (163): `b-ahc-stirx`, `b-ahc-stial`
- Left out: sexual assault care and HIV prophylaxis (abuse note); mood and suicide (mental health note); details of poisoning (poisoning note)

## Verify

Confirmed while building:
- IAP adolescent friendly services 2022 read (indianpediatrics.net, June 2022, p 477): time alone from 10 years, consent to history and examination from 12, treatment from 18, transition by 18.
- POCSO, MTP and Supreme Court 2022: same wording as the abuse, gynaecology puberty and MTP notes. POCSO unchanged after the Supreme Court's January 2026 request (SCC Online report; press in December 2026 still asks for the change).
- Juvenile Justice Act section 77 text read (advocatekhoj.com). Helpline 14446: PIB release 2326763. NFHS-6 India fact sheet read: 6.7% and 20.1%.
- WHO categories: DMPA 2 under 18 (also the Ministry's MPA manual, read), IUD 2 under 20, implant 1 (US MEC 2024 table read; WHO 2025 age rows not opened). Bone recovery: MPA manual. Emergency pills not refused for age or marital status: Ministry ECP manual, read.
- CRAFFT cut-off 2 (PMC13677812). Nicotine under 18 (PMC12432397). WPATH Tanner 2 (PMC9553112). Sudden sniffing death (PMC10266853). Eclampsia and small babies (PMC13475349).
- STI doses: CDC 2021 pocket guide read (chlamydia, herpes); gonorrhoea, pelvic infection and NACO cefixime 800 mg agree with the medicine STI notes. Vomiting within 3 hours (PMC13268839; the Ministry manual says 2 hours).

Reviewer (26 Dec 2026):
- Naloxone confirmed: 0.1 mg/kg, at most 2 mg, every 2 to 3 min (Red Cross PALS card 2025). Corrected: this is for a child who is not breathing; 0.01 mg/kg to start if he still breathes or is dependent, as in the poisoning note. The IAP 1 to 2 mg bolus is not weight-based and is not used.
- WHO age categories: the 2025 document's age table could not be opened. US MEC 2024 read: IUD 2 under 20, DMPA 2 under 18, implant 1, combined pill 1, combined pill with aura 4; the gynaecology contraception note gives the same for WHO. "2025" taken out of the table caption.
- Transgender amendment 2026 confirmed: Act text read (livelaw.in: section 7(1A) hospitals report surgery; section 18 crimes of compulsion); order of 15 Dec 2026 protecting doctors (scobserver.in). Text rewritten.
- POCSO: still an offence and still reportable under 18; hearings in July 2026 changed nothing (Telangana Today). Wording agrees with abuse-pocso-violence.
- Avoid catecholamines in solvent arrhythmia (PMC8710132).
- Corrected: "nearly all deaths" to "most deaths". Added: doxycycline with gonorrhoea unless chlamydia is excluded (CDC 2021); pregnancy test 3 weeks after emergency contraception.
- UNCHECKED: buprenorphine from 16 years (labelling age disputed, PMC13723373); Independent Thought 2017 (recalled); no beta-blocker with cocaine; follow-up intervals; naloxone 0.01 mg/kg start (standard teaching).

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Naloxone 10 microgram/kg, at most 400 microgram, as the first dose: Perth Children's Hospital monograph (resuscitation) and Kinderformularium (overdose), which says to start as low as possible in long-term opioid users. Both are now in the note.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-implant-arm-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC12385276.1/diagnostics-15-02106-g003.jpg | Contraceptive implant on X-ray of the left arm (Figure 3) | X-ray: Diagnostics (Basel) 2025;15(16):2106, CC BY 4.0, via PMC | dd5091e82967ba14c4d59fa420dd20fc2374e4182e5805e188594fda0097109c | after `b-ahc-meth`: What to do when an implant cannot be felt |
| paed-gonorrhoea-gram | in library | Gonorrhoea: Gram-negative intracellular diplococci in neutrophils, male urethral swab (Figure 1) | Micrograph: Pathogens 2020;9(2):91, CC BY 4.0, via PMC | f0430f048a3eb133febd673f71dbd45419bb5bbfd94354742ba72e39d8f0e431 | after `b-ahc-stirx`: Organism looks the same at any age |
