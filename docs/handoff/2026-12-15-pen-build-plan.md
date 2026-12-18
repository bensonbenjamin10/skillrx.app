# Tablet pen: build plan (15 Dec 2026, app build thread)
Claude Doc: https://claude.ai/artifact/1qXFMuHxMXhti8fMsqR1r2 (private until Benson sets its sharing)

Tablet test (Tab S9 Ultra, S Pen, Chrome, 15 Dec): pen identified on every stroke; pressure 0-1, tilt to 44 deg;
hover works; side button and eraser end never reach the page; ~360 pts/s, 5 ms median paint; palm ignored; finger
scroll and pinch reach the page; finger scroll while the pen touches does NOT work (Benson confirmed).
Rule: pen writes, fingers move the page, never both. Eraser/highlighter/undo are toolbar buttons only.
Results: skillrx/design/reviews/pen/spike/results-2026-12-15.md

Parts (app ids R1-166..171), each via review -> fix -> CI -> squash merge -> staging, behind a switch until part 6:
1 R1-166 ink engine (shared pure TS) + show saved ink on phone/tablet/web ("Written on your tablet", dimmed Delete/Keep)
2 R1-167 pen surface + toolbar (native: Gesture Handler stylus + Skia); native check on Benson's Mac before merge
3 R1-168 saving: steps, offline queue + sync, "Couldn't save", note-full line
4 R1-169 lasso: Delete, Make a card, Ask Rx; Turn into text hidden until handwriting vendor chosen
5 R1-170 My marks handwriting rows + Show my ink
6 R1-171 device pass on Tab S9 + fixes
Web writes nothing (server v2.1: no 'web' writer); recommended no for release 1.
Open for Benson: ink lag? black drawing box? web writing? handwriting vendor.
