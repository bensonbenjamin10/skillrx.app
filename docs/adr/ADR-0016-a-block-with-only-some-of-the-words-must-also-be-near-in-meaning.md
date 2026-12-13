# ADR-0016 — A block with only some of the words must also be near in meaning

- **Status:** Accepted (Benson, 13 Dec 2026, 10:26 IST, on a decision card: "Accept" to "Accept the search rule: a
  result must hold every word or be close in meaning?"; Decision Log D-49). In effect on staging since PR 58; the
  numbers stay tunable.
- **Date:** 2026-12-13
- **Deciders:** Benson (product), claude (server stream)

## Context

ADR-0014 §4 ranks search results keyword first: strong keyword hits, then meaning hits inside a relevance floor
("cosine distance ≤ 0.75 to start, tuned on a recorded query set"), then weak keyword hits. Its aim: a doctor asking
about something no note covers gets nothing, never the nearest unrelated block.

The first run with the real models on staging (13 Dec 2026, 22 phrases against the 5 pilot notes; project files
`skillrx/design/reviews/search-ask-staging-eval.md`) showed two ways that aim was missed:

- The floor was far too loose. The right block sat at 0.21 to 0.33 for every real phrase; five phrases no note covers
  still returned blocks, the nearest at 0.41 to 0.48.
- "Weak keyword hits" included a block holding only some of the words, so a phrase no note covers still returned
  blocks of any note that say "criteria", "India" or "acute".

Rx's grounding (ADR-0014 §6) reads the same index, so the same passages reached the model.

## Decision

1. **The floor is 0.38 for Search** (`MEANING_FLOOR`), from that run. It is a tuning value: it moves with evidence
   from a recorded run, without a new ADR.
2. **A note block that holds only some of the words counts on its own only when the meaning leg could not judge it:**
   the leg did not run (no model, or it failed), or the passage has no vector of the current model yet (just
   published, or refused by the vendor). When the leg ran and judged the passage, such a block is shown only inside
   the floor. A block holding every word (exactly, by stem, or with the last word as a prefix) always counts.
3. **Question stems keep their some-words matches.** A stem is short and a doctor looking for a question remembers
   a few of its words; the staging run probed note passages only, so the stems' rule stays as it was until a run
   measures it.
4. **Rx's grounding uses a looser floor than Search** (`GROUNDING_FLOOR`, 0.45 to start): a passage that is only
   near the question costs the doctor nothing, because the answer is still kept only when it cites a passage word for
   word (§6), while too tight a floor makes Rx say "Nothing in your notes covers that yet" for a fair question.
5. **A follow-up asked from Search that finds nothing is read against what the question before it found.** "And in
   pregnancy?" is near nothing by itself; the doctor means the subject they just asked about.

## Consequences

- A phrase no note covers returns nothing in the notes section instead of five loosely related blocks.
- Search depends more on the meaning leg being healthy; when it is not, the old word-only behaviour returns and the
  reply is marked `degraded`.
- Known limits, recorded in `docs/domains/learning.md`: "curb 65" typed without its hyphen matches the stored
  "CURB-65" only by meaning (Postgres stores `-65` as a signed number; the fix belongs to how the index text is
  built), and words spread over two pieces of one long paragraph count as some of the words.
- 0.38 and 0.45 rest on one run over five notes. Each staging run is recorded and the values are revisited as notes
  are added; 0.45 in particular has not been measured yet.

## Alternatives considered

- **Keep some-words hits as weak hits.** Rejected: it is the leak the run showed.
- **Drop some-words hits always.** Rejected: a passage with no vector, or a search with the model down, would lose
  its only way to be found.
- **One floor for Search and Rx.** Rejected for now: a wrong search result is shown to the doctor as it is; a loosely
  related passage given to Rx is only read, and the answer is checked against it.
