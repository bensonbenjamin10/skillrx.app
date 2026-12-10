# ADR-0002 — Notes are built from books; screens are designed in Claude Design

Status: Accepted (Benson, 10 Dec 2026) · Amends ADR-0001 §10 (design gate)

## Context
ADR-0001 assumed a doctor reads the textbook through a full-width reader, and that screens are designed in Figma.
Benson corrected both on 10 Dec 2026.

## Decision
1. Textbooks are the source of the curriculum, never the reading. Each topic is turned into a note of typed blocks,
   with Medico's question and explanation experience built into the reading. The model is canon in
   `docs/canon/07_LEARNING_MODEL.md`.
2. The design gate stays, but screens are designed and approved in Claude Design instead of Figma.

## Consequences
The spine's taster, Today and read steps change to the note model. The content pipeline drafts blocks, in-note
questions with per-option analysis, and trap blocks. The first designs of the taster and reader are redrawn.
