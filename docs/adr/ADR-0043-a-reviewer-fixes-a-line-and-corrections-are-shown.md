# ADR-0043 — A reviewing doctor fixes a line, and corrections are shown

- **Status:** Accepted (Benson approved the boards on 25 Dec 2026, "Yes, build both")
- **Date:** 2026-12-25
- **Deciders:** Benson (product owner); claude (architecture)
- **Related:** ADR-0038 §4 (the sign-off), ADR-0041 §9 (corrections from the repository), LEDGER R1-293

## Context

A reviewing doctor could tick a marked line, send the whole draft back, or discard it. A wrong word cost a new draft a day later, so on
25 Dec 2026 five updates went out quickly, three of them with an error. When those were put right, a doctor who had read the wrong words had
no way to learn of it: the page only said "Corrected and checked by".

## Decision

1. **Words have addresses.** `packages/contracts/src/update-places.ts` lists every place in an update that holds words, named by the part's own
   id. A change of words is an address and the new words. A drawing, a quiz key and a source cannot be changed this way; a chart's bar is
   drawn again from its new number.
2. **The doctor changes the words of the draft on screen** (its hash). The server puts them in, refuses what no longer makes an update and says
   which line, and keeps the result as a new draft that is checked and read against the original from the start. Nothing is published by it.
   A tick stands only for the same doubt about the same words; one that speaks of the whole draft (a number, the missing second reading) stands
   for that draft alone, and when someone else changed the draft every tick goes.
3. **The signing doctor says whether the live version was wrong.** Publishing over a live version asks it, and asks for one line on what was wrong.
   That line, and the words that changed on the page, are kept with the version and shown on the update to everyone. A new version with only
   wording or pictures says nothing extra, and is no longer called corrected.
4. **Those who read the wrong one are told.** The newest version a doctor opened is kept (`updates.opens`, erased with the account). One
   corrected after that is marked in their list and on Today until they open it again. No push is sent.

## Consequences

- Within a part that gained or lost a line, what is gone and what is new are told apart, never paired. A change that was itself changed again is
  no longer shown.
- When more than twelve places changed, it is another update, and only the doctor's line is shown.
- Opens are kept from this release on, so a doctor who read a version before it is not marked.
- A version corrected before this release has no line to show, and no longer says "Corrected and checked by".
- An app from before this release cannot publish over a live version: the server asks for the answer that app does not know to give.
- A person who publishes through the admin connector passes the same line.
