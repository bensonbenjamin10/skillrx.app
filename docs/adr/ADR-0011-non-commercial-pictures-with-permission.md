# ADR-0011 — Non-commercial and no-derivatives pictures, with Benson's permission

- **Status:** Accepted (Benson, 12 Dec 2026)
- **Date:** 2026-12-12
- **Deciders:** Benson Benjamin

## Context

ADR-0008 §3 refused every non-commercial licence because SkillRx is paid. Medico keeps real images under
non-commercial (NC) and no-derivatives (ND) licences and Benson handles the permissions (Drive: "SOP — PG notes
correction to print-ready book", Licences). Many of the best clinical images on Commons and in PMC are NC or ND.

## Decision

- The licence list adds `cc-by-nc`, `cc-by-nc-sa`, `cc-by-nd` and `cc-by-nc-nd` (3.0 and 4.0), and `cc-by` and
  `cc-by-sa` 3.0.
- Every NC or ND picture **needs permission**: Benson obtains it from the rights holder. The admin connector warns on
  import and lists such pictures as "needs permission" (`needsPermission` in contracts).
- An ND picture is shown as it is: it cannot be the source of a redraw or a generated image (the validator and the
  import refuse it). Resizing to our stored sizes and drawing label pins over it in the reader are not derivatives.

## Consequences

- Recording each permission is Benson's step, outside the code for now. If permissions need tracking in the product,
  a `permission` reference on the source is the next step, with sign-off refusing an NC/ND picture without one.

## Alternatives considered

- Keep refusing NC/ND (recommended earlier): fewer legal steps, but gaps that Medico's practice already fills.
