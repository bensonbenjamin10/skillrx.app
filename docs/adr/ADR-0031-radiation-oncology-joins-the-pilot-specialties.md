# ADR-0031 — Radiation Oncology joins the pilot specialties

- **Status:** Accepted (Benson, 26 Dec 2026: "Yes"). Proposed 19 Dec 2026 at his request ("lets start the rad onco books")
- **Date:** 2026-12-19
- **Deciders:** Benson

## Context

ADR-0001 §2 names the pilot specialties: Medicine, Surgery and OBGYN. Benson has asked to start the Radiation Oncology
books, so residents and practising radiation oncologists need to be able to choose the specialty at onboarding and
find its book in the Library. A specialty is catalogue data in code (`curriculum/domain/catalogue.ts`), so adding one
is a commit, but it changes the pilot set the ADR names.

## Decision

The pilot specialties are General Medicine, General Surgery, Obstetrics & Gynaecology and **Radiation Oncology**
(`radiation-oncology`, MD, textbook "Perez & Brady 8e"; book slug `perez-brady-8e`, short label "PB8"). It is offered to
residents and practising doctors like the others, with the same exams and the same planned pass (5100 minutes) until
its notes are published. Its contents are imported, like Harrison's, only from a reviewed
`content/radiation-oncology/perez-brady-8e.contents.json` recorded in `REVIEWED_CONTENTS`, in a later change.

## Consequences

- Onboarding, the public plan preview and the Library list four specialties; nothing in the clients is keyed to the
  old three. Until its book and notes exist, a radiation oncologist sees the Library's empty state for their subject,
  with Medicine's notes offered from elsewhere, as Surgery and OBGYN residents see today.
- Stages without a specialty still learn on Medicine.

## Alternatives considered

- **Wait for the book's contents first:** the content work needs the specialty id to create the book against.
