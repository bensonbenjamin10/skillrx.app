# ADR-0010 — Pictures are sourced as Medico's figure SOP does, simulated images included

- **Status:** Accepted (Benson, 12 Dec 2026)
- **Date:** 2026-12-12
- **Deciders:** Benson Benjamin

## Context

ADR-0008 §3 listed where a note's media may come from: open-licence images, the licensed book under an agreement, our
own recordings and Decode-style redraws. Medico already sources figures for its notes and mock papers with a working
method (Drive: "SOP — PG notes correction to print-ready book", Pictures; `figure-job-report-2026-10-05`): real images
first, schematics drawn in code, simulated teaching images from an image model when no real one exists, every picture on
a contact sheet, a separate checker. Benson asked that SkillRx use the same systems.

## Decision

- Sourcing follows the Medico SOP, in the order and with the checks written in `docs/agents/content-media.md` §2.
- A new `source.origin`, `generated`: a simulated teaching image made with an image model (never a patient's picture).
  It is our own (`licence: "own"`) and its credit says "Simulated", so a doctor never takes it for a real case. The
  note validator and the library's import both refuse anything else.
- Non-commercial and no-derivatives licences: decided in ADR-0011.

## Consequences

- A generated or code-drawn picture reaches the library as bytes (`PUT /v1/admin/media/images/:id` with `data`), since
  the url import only fetches from open-licence hosts. *(Changed by ADR-0024, 14 Dec 2026: the url import fetches
  from any public address; a generated or drawn picture still comes in as bytes, since it has no address.)*
- Generated pictures are listed for a clinician's look before sign-off.

## Alternatives considered

- Real images only: leaves gaps where no open-licence picture exists (Medico's figure job needed 39 simulated images
  out of 206).
