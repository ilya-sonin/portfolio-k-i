# Work carousel — 2026-11-13

The home work section is rebuilt as a rotating deck. The active project is a browser-frame card in front; the next two peek below it, rotated a couple of degrees. A numbered index (01 BLOOM … 05 RENEW) and the project caption sit beside the deck on desktop and stack under it on narrower screens.

Motion and behaviour:

- Autoplay advances every 5 s while the section is at least 30 % visible.
- Hovering the section schedules one extra advance after 1.2 s, then the 5 s cadence continues.
- Clicking an index item switches immediately and pushes the next auto advance 8 s out.
- The leaving card flies up with a ±9° tilt, fading out in 0.32 s while its transform settles over 0.7 s; the next card rises from the deck over 0.85 s.
- The caption cross-fades: the outgoing one leaves in 0.2 s, the incoming one starts 0.18 s later, so the two titles never sit on top of each other.
- Autoplay stops while the section is off screen, while the tab is hidden, on keyboard focus inside the section, and always under `prefers-reduced-motion`.
- Inactive slides and captions get `inert`, so only the visible project is tabbable.

Placeholder content still reuses the BLOOM and ОРБИТА artwork for FORMA, PULSE and RENEW — the section is ready for real material (task T-0019).

Measured at 1440×900: section 1174 px tall (about 1.15 screens), deck 802 × 602 px, front card 817 × 622 px including its rotation. At 1024 the deck is capped at 760 px wide; at 390 it is a 336 px square with the caption and a two-row index below. No horizontal overflow at 320, 390, 768, 1166 and 1440.

Verification: `npm run check` (0 errors/warnings), `npm run build`, Impeccable detector (no findings), 21/21 Playwright scenarios — including a new carousel test (hover nudge, timed advance, index click), the reduced-motion check (no advance after 1.6 s), the no-JavaScript check (first project in front, five caption links) and the updated mobile-preview checks.
