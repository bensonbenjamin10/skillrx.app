# ADR-0046 — Anaesthesiology, Paediatrics and Orthopaedics join the pilot specialties

- **Status:** Proposed 25 Dec 2026, at Benson's request ("which departments have the highest number of seats in india?
  lets prioritize and do 2 or 3 more"); recorded for his confirmation. The books are Claude's pick, which he may change
- **Date:** 2026-12-25
- **Deciders:** Benson
- **Related:** ADR-0001 §2 and ADR-0031 (the pilot specialties), ADR-0040 (books whose pages are not verified)

## Context

Benson asked for notes for the largest departments not covered yet. By MD/MS seats for 2026-27 (NMC seat matrix of
6 November 2026, as reported by Medical Dialogues) those are Anaesthesiology (6,419), Paediatrics (4,893) and Orthopaedics (4,366).
A book hangs off a specialty id, and a resident chooses the specialty at onboarding, so the ids must exist first.

## Decision

1. Three specialties join the catalogue: `anaesthesiology` (MD, "Morgan & Mikhail 7e"), `paediatrics` (MD, "Nelson 22e")
   and `orthopaedics` (MS, "Apley & Solomon 10e"). They are offered to residents and practising doctors like the others,
   with the same exams and the same planned pass (5100 minutes) until their notes add up to it.
2. Anaesthesiology and Paediatrics stand on the medical shelf of the picker and Orthopaedics on the surgical one.
3. Each book is added by its own change: `book.json`, a contents file and its line in `REVIEWED_CONTENTS`. The notes are
   written without the print, so each book is marked `pagesVerified: false` (ADR-0040).

## Consequences

- Onboarding, the public plan preview and the Library list seven specialties. Until its notes are signed off, a doctor
  in a new one sees the Library's empty state for their subject, as Radiation Oncology residents did before theirs.
- The updates engine (ADR-0038), on its daily run, writes only for the specialties in `UPDATES_SPECIALTIES`; the new three read the general
  journals until they get a journal list of their own.
- Stages without a specialty still learn on Medicine.

## Alternatives considered

- **Hide a specialty until its notes are live.** The catalogue has no such state, and Radiation Oncology did not need it.
- **Three changes, one a specialty.** They would edit the same lines at the same time.
