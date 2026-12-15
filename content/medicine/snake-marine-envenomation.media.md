# Media plan: sea snakes, jellyfish, stingrays and seafood poisoning (topic 3 of 3, Harrison's 21e ch. 460)

One line per level-1 section: the media it carries, or none and why. 2 pictures placed, no video, no active lesson.

- `h-marine-seasnake`: none. A photograph of a sea snake's paddle tail would help recognition, but none of
  teaching quality was found within the picture cap; the syndrome is taught in text.
- `h-marine-cnidaria`: none placed. The teaching picture is the linear, tentacle-pattern welt of a jellyfish sting.
  The open-licence box jellyfish paper found (PMC12448702) shows laboratory and porcine skin assays, not human stings.
- `h-marine-spines`: two pictures. `b-marine-lionfish-image` after `b-marine-hot`: hot water immersion and blistering
  after a lionfish spine sting; teaches the first aid and the local course. `b-marine-stingray-xray` after
  `b-marine-stingray`: a retained, fragmented stingray barb on a foot X-ray; teaches why the wound is imaged.
- `h-marine-seafood`: none. Poisonings are taught by toxin and timing; a photograph of a fish is decorative.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| marine-lionfish-sting-finger | https://pmc-oa-opendata.s3.amazonaws.com/PMC13417001.1/tropicalmed-11-00187-g001.jpg | Lionfish spine sting of a finger, hot water immersion and blister formation (Figure 1) | Photo: Trop Med Infect Dis 2026;11(7):187, CC BY 4.0, via PMC | 7c678296ddcc491aa4e1392c0da11917eae8662d3577dd308ea9d5e224452a23 |
| marine-stingray-barb-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC13517998.1/cpcem-10-426-g002.webp | Retained stingray barb in the soft tissue of the foot on plain radiograph (Figure 2) | Radiograph: Clin Pract Cases Emerg Med 2026;10(3):426-8, CC BY 4.0, via PMC | 851c3ff383dce8361ade2d6172c1acd10cc1bb803a38e8312d8c0f819ca9059f |

Licences read from the PMC open-data JSON (`license_code` "CC BY" for PMC13417001.1 and PMC13517998.1). Lionfish:
JPEG 788 x 616 px, hands and fingers only, no face, no brand. Stingray: WebP 498 x 661 px, a foot radiograph. Neither
sha256 appears in any other note (grep of content/medicine, 15 Dec 2026).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 460, pages 3596 to 3607 (whole chapter range). Original writing; guidelines named only.
- Tuning: 4 sections, 37 blocks, 7 questions (1, 2, 2, 2), 14 cards (3, 4, 4, 3), 2 pictures. Warm-up:
  `q-marine-seasnake`, `q-marine-ciguatera`. Kept brief, as the chapter's weight for India is the snakebite topics.

## Verify

1. Beaked sea snake (Hydrophis schistosus) as the main cause of serious sea snake bites on the Indian coast; no sea
   snake antivenom available in India; the Australian product.
2. Physalia washing onto Indian west coast beaches (Mumbai, Goa) in the monsoon.
3. Vinegar: recommended for Chironex; disputed for Physalia; pressure immobilisation no longer advised (Australian
   Resuscitation Council guideline 9.4.5). Hot water 45°C for 20 minutes for bluebottle stings.
4. Irukandji onset 20 to 40 minutes; treatment with opioids, phentolamine or GTN; magnesium not named (evidence weak).
5. Hot water immersion for fish spine stings at about 45°C for 30 to 90 minutes; stonefish systemic effects.
6. Stingray barbs radio-opaque often enough to justify X-ray, ultrasound as an alternative.
7. Vibrio vulnificus regimen (doxycycline plus ceftazidime or third-generation cephalosporin; IDSA 2014);
   M. marinum regimen (clarithromycin with ethambutol or rifampicin, months); Erysipelothrix penicillin.
8. Ciguatera: onset range, relapse triggers (alcohol, fish, nuts), mannitol RCT (Schnorf et al, Neurology 2002) no
   benefit over saline.
9. Scombroid fish list; H1 and H2 antihistamines.
10. Tetrodotoxin onset 10 to 45 minutes; saxitoxin onset within an hour; recovery in a day or two with ventilation.
11. Indian reports: pufferfish poisoning on the Tamil Nadu, Kerala, Andhra and Odisha coasts; paralytic shellfish
    poisoning after clams on the south-west coast; ciguatera on the Karnataka coast (Mangaluru, around 2015). Remove
    any that cannot be sourced.
12. Pictures: caption and alt text match the panels (lionfish A to G; stingray barb fragments with arrow).

## Reviewer checks (15 Dec 2026)

- Confirmed (standard references): vinegar 30 seconds for box jellyfish, seawater rinse and hot water about 45°C for
  20 minutes for bluebottle, no pressure immobilisation (Australian Resuscitation Council 9.4.5); hot water 30 to 90
  minutes for fish spines; Vibrio vulnificus doxycycline plus ceftazidime (IDSA 2014); mannitol no better than saline
  in ciguatera (Schnorf et al, Neurology 2002); no sea snake antivenom in India.
- Fixed: pufferfish poisoning location list (four named states not all sourceable) reduced to "India's southern
  coasts".
- Uncertain: the ciguatera report from the Karnataka coast and PSP after clams on the south-west coast are kept from
  memory of published Indian reports (Mangaluru 2015; Kerala and Karnataka clam outbreaks) without a citation in the
  block.
