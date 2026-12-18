# Media plan: infective endocarditis (topic 1 of 3: who gets it, the organisms, the clinical picture)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). Reviewed with the
note. 1 picture placed; 4 more planned. This topic keeps the pilot's slug, which the CI tests publish as written, so its
planned pictures are not written as `media-slot` blocks (sign-off refuses slots): each goes in as its block once sourced,
at the place named below.

- `h-ie-who`: none. Classification and epidemiology are a table and prose; nothing to see.
- `h-ie-organisms`: none. Organisms by setting are a table; a micrograph would decorate, not teach.
- `h-ie-pathogenesis`: planned `b-ie-vegetation-slot`, after `b-ie-mechanism-pearl` (own Decode-style schematic, origin `own`): jet, injured endothelium,
  platelet-fibrin clot, adhering bacteria, layered vegetation, embolus. A mechanism in a sequence reads faster drawn.
- `h-ie-clinical`: image `b-ie-janeway-image` (kept from the pilot; light skin only, swap for brown skin when found).
  Planned (after `b-ie-q-osler`, then after `b-ie-right-sided` for the CT): `b-ie-osler-slot` (Osler nodes photo; the only Commons photo found for the pilot has henna, so it stays a
  slot), `b-ie-roth-slot` (fundus, Roth spots), `b-ie-septic-emboli-slot` (chest CT, cavitating septic emboli).
  Signs are recognised by eye; the CT pattern separates septic emboli from TB and pneumonia.

Moved to the other topics with the pilot's sections: the Duke active lesson and the held TEE video candidate
(8XLDciuXxfs) are now planned in `ie-diagnosis-complications.media.md`.

## Drafting notes (author, 13 Dec 2026)

- Source: Harrison's 21e, chapter 128 as in book.json; `source.pages` is the chapter's whole range 1027-1040.
  **Chapter number and pages are unverified** (no PDF of the book was available; pack HO-001). No block-level pages,
  figure numbers or quotations.
- Pilot ids removed from this topic (sections moved to topics 2 and 3 under new ids there), for sign-off
  (`acceptRemovedBlockIds`): blocks `h-ie-duke`, `b-ie-cultures`, `b-ie-major`, `b-ie-minor`, `b-ie-classification`,
  `b-ie-duke-trap`, `b-ie-q-typical`, `b-ie-echo`, `b-ie-algorithm`, `b-ie-q-classify`, `b-ie-duke-lesson`, `h-ie-treat`,
  `b-ie-principles`, `b-ie-regimens`, `b-ie-mssa-trap`, `b-ie-oral`, `b-ie-q-mssa`, `b-ie-surgery`,
  `b-ie-surgery-pearl`, `b-ie-q-surgery`, `h-ie-india`, `b-ie-prophylaxis`, `b-ie-rhd-trap`, `b-ie-q-prophylaxis`,
  `b-ie-rhd-india`. Questions `q-ie-typical`, `q-ie-classify`, `q-ie-mssa`, `q-ie-surgery`, `q-ie-prophylaxis`. Cards
  `c-ie-cultures`, `c-ie-definite`, `c-ie-typical`, `c-ie-fever`, `c-ie-mssa`, `c-ie-efaecalis`, `c-ie-surgery`,
  `c-ie-prophylaxis`. Warm-ups changed accordingly.
- Kept ids: `h-ie-who` (heading text changed), `b-ie-intro`, `b-ie-organisms` (rows r1-r6 kept, text of r3-r5
  revised, rows `r-enterococci`, `r-fungi` added), `b-ie-gallolyticus-pearl` (adds "adenoma, a benign polyp"),
  `b-ie-clinical`, `b-ie-osler-mnemonic`, `b-ie-janeway-image`, `b-ie-q-gallolyticus`, `b-ie-india` (now substrate and
  culture-negative only; the prophylaxis half moved to topic 3), `b-ie-summary` (p1-p8 kept as positional ids, text
  rewritten for this topic, `p-right` added); question `q-ie-gallolyticus` unchanged; cards `c-ie-gallolyticus`,
  `c-ie-osler`.
- Coverage left out here, by design: Duke, imaging, complications (topic 2); treatment, surgery, anticoagulation,
  devices, prognosis, prophylaxis (topic 3). Loeffler endocarditis named only, no concept link (no curriculum slug
  checked). Non-infective endocarditis given resident/PG depth only.
- Verify: (1) PVE timing: Harrison's 2 and 12 month cut-offs vs ESC 2023's 1 year, as written in `b-ie-types`.
  (2) Health care-associated definition (48 hours; recent outpatient care) follows the AHA 2015 usage; confirm against
  the book. (3) Garg N et al., Int J Cardiol 2005 (192 Indian patients, 1992-2001): citation details and that it
  reports RHD as the leading substrate and a high culture-negative rate; no numbers from it are stated. (4) Septic
  abortion as a classic setting of right-sided IE (from the Medico bank list; textbook support to confirm).
  (5) E. faecalis as a pointer to colonic lesions (row `r-enterococci`): ESC 2023 wording to confirm.
- Tuning: within it (6 questions, 13 cards, 1 picture + 4 slots, no lesson).
