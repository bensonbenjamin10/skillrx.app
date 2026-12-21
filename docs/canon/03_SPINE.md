# 03 — The spine (Release 1)

Actor: a first-year MD Medicine resident in India. Full spec: Drive, 03 Product Specs, *SPEC Spine*.

1. Welcome: "See your plan before you sign up" (ADR-0034), with "I have an account" for doctors who have one
2. Segment
3. Goal (specialty, exam) and target date (pre-filled from the exam calendar)
4. Daily time
5. Her plan, from the public preview: days to the exam, the finish date with its year, tonight's free note
6. Save it: name and WhatsApp number, terms consent
7. The code (Twilio Verify, SMS fallback); her answers and name are saved when it is right
8. Taster topic in the real note reader (free, not metered): blocks, one in-note question with the full
   explanation, guided tips
9. First win, reminder time (push permission only after it)
10. Today: countdown, 2-minute recall, today's topic with a personal time estimate, due cards, progress
11. Learn a topic: optional warm-up, a note of typed blocks with in-note questions and Medico explanations,
    trap blocks, auto cards; position synced across devices (see 07_LEARNING_MODEL)
12. Meter and limit (server-decided), guided plans sheet
13. Subscribe through RevenueCat; access opens without a restart
14. Switch segment or goal; the path re-plans, history kept

Exit: a real person walks 1–14 on staging on a phone, a tablet and the web.
