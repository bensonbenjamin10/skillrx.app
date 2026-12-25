# Daily updates: where it stands (25 Dec 2026)

- **What:** "New in Medicine" on Today, See all, one update with drawings, an animation or a film, save, ask Rx or a
  reviewing doctor; the admin's check; and an engine that finds, writes, draws and checks drafts. LEDGER R1-272,
  ADR-0038, `docs/domains/updates.md`.
- **Boards:** https://claude.ai/artifact/H9EnyGoUbJen4rcce2kkJ7, approved by Benson 25 Dec 2026, 1:26 pm IST, with "keep the design language, the colours and the
  way the article was presented" at 1:27 pm. The canvas is private: Benson must set its sharing before anyone else can
  open it. The generator is in the shared files folder, `skillrx/design/daily-updates/gen.py`.
- **Drafts ready for sign-off:** three in `content/updates/`: WHO's sepsis guideline, the FDA's teclistamab approval and
  the PEITHO-3 trial. Each quote was found word for word in the original on 25 Dec 2026. None is published.
- **Review:** done by a different agent on 25 Dec 2026; what it found is fixed and listed in the LEDGER row.

## Needs Benson

1. Import the three drafts (connector `import_update_draft`, one per file), read each beside its original, and publish or
   send back: Me → Updates to check, or `publish_update`. The checking doctor's name is shown to every reader.
2. Turn the engine on when drafts are wanted each morning: `UPDATES_ENGINE_ENABLED=true` on the server, and
   `UPDATES_SPECIALTIES` (default general-medicine). It has not yet run with the real model: read its first drafts closely.
3. Say who answers doctors' questions day to day.
4. The next store build must include `react-native-svg`. The web has it already.

## Not in this version

Camera video, sound, generated photographs, NICE and CDSCO (no feed a machine may read), a daily notification.
Next, as Benson set out: live and recorded classes, then topic discussions.
