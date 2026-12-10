# The dev-agent loop

How SkillRx is built after the design gate (approved by Benson, 10 Dec 2026). Every item goes round the same loop.
Builder ≠ reviewer, always.

1. **Pick along the spine.** The next item is the first spine step that is not walkable end to end, whatever the
   LEDGER order says (`CLAUDE.md` §1). Breadth items wait until the spine holds.
2. **Claim.** Set the LEDGER row to `claimed` with the owner. One item, one context, one branch off `origin/main`.
   Two agents never edit the same files; schema changes go through `packages/db` one at a time.
3. **Ground.** Read `CLAUDE.md`, the ADRs for the area, `docs/canon/`, the domain spec, the row's
   `docs/ledger/<id>.md`, and the approved boards on the design canvas for every screen it touches.
4. **Build to the Definition of Done** (`CLAUDE.md` §5): the actor's flow works end to end, unit and integration tests
   (real Postgres), the apps build, screens match the boards on phone, tablet and web with loading, empty, error and
   retry states, domain spec updated. Run `pnpm verify` locally.
5. **Open a PR** that names the item, the actor's flow, what ran (which database), and what could not run.
6. **Independent review** by a different agent, given the diff and the item, not the builder's conclusions:
   bugs, edge cases, security, concurrency, and an end-to-end trace of the flow against the code. Findings are
   rated by what the doctor would experience.
7. **Fix and re-review** until the reviewer says merge. Record each round on the LEDGER row.
8. **Merge** when CI is green and the review is clean. Move the row to `done` with its evidence.
9. **Report at checkpoints** to the product seat log in Drive (newest first, IST): what shipped, what is next, and
   anything that needs Benson (a decision, an approval, a device walk). Only Benson marks a decision Decided.

A change to a screen's design goes back through Claude Design and Benson's approval before code.
