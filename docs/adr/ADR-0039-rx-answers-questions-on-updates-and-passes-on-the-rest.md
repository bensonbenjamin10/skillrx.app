# ADR-0039 — Rx answers doctors' questions about an update, and passes on what it cannot answer

- **Status:** Accepted (Benson, 25 Dec 2026, 3:16 pm IST: "build an auto answer system for questions, and escalate to
  admin or faculty (will build faculty roles in future)")
- **Date:** 2026-12-25
- **Deciders:** Benson (product owner); claude (architecture)
- **Changes:** ADR-0038 §6 (Rx answered from the update alone; the doctor had to send the rest on themselves)
- **Related:** LEDGER R1-273, `docs/domains/updates.md`

## Context

A doctor who asked what an update does not say was told so, and had to send the question again to a reviewing doctor.
No reviewing doctor was told that it waited, and the asker was not told of the answer.

## Decision

1. **Rx answers at once, from two places, kept apart.** It is asked twice at the same time: once with the update's own
   signed-off words, once with the parts of its original document that share the question's words. The update's answer
   is used when there is one. Otherwise the original's is, and it says that no doctor has checked it. Only addresses
   the signed-off claims quote are opened. Each line from the original must quote it, four words at least, found there by
   code, and may hold no number that is not there. That proves the words exist, not that the line reads them rightly,
   and the first sentence has only the number check. So the label stays, and the answer is the asker's alone.
2. **An automatic answer is for its asker only.** It is never kept and never shown to anyone else. What stands under an
   update for everyone is written by a doctor and carries that doctor's name.
3. **What Rx cannot answer is passed on by itself**, in the same request. The sheet says so before the doctor asks.
   Five may wait for each doctor; past that Rx says the question was not passed on. When Rx is down or the day's
   answers are used, the doctor can send the question themselves, and may do so when an answer did not help.
4. **The reviewing doctors are told, and so is the asker.** One push for all the questions that came since the last
   one, looked at every five minutes, from 8 am to 10 pm India time. It never carries the question's words. The asker
   gets one push when the first answer is posted. A question can also be left without an answer; its asker sees that.
5. **Reviewing doctors are the admins for now.** `RolesService.adminIds()` says whom to tell and `AdminGuard` who may
   answer. A faculty role will widen these two places. Nothing is built for it before that role exists.

## Consequences

- Rx reads a public document no doctor of ours checked for that question. The label, the quote and number checks, and
  the asker-only rule are what bound that.
- Each server reads an original once per version of an update, when a doctor first opens it, and keeps its words in memory
  (20 updates at most). One still not read 2.5 seconds after a question is left out of that answer.
- Every question costs two model calls instead of one. The day's limit of 15 is unchanged.
- The asker's push has no quiet hours of its own: it goes when the reviewing doctor answers.
- A web page left open from before this change does not say that a question may be passed on. No update was published
  before it, so no such page can be asked anything.
- Admins get their pushes only on a phone with the app and notifications on. Without one, questions wait in Updates to check.

## Alternatives considered

- **Show Rx's answers to everyone.** Machine text under a doctor's sign-off, unread by one. No.
- **Rx drafts an answer for the reviewing doctor to approve.** Useful once the queue is long; it is empty today.
- **Answer from the web or the model's own knowledge.** Nothing to check it against.
