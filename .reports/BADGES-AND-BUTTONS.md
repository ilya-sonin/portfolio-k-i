# Hero badges and button motion — 2026-11-08

Implemented three CSS 3D badges using depth slices and beveled material shading. Black 2 px face outlines and outlined sidewalls incorporate the user's refinement. CTA, navigation and text controls roll between faces, with decorative duplicates hidden from accessibility APIs. Icon controls retain their own state behavior. Reduced-motion CSS removes spatial movement. No dependency was added.

Validation: `npm run check` (0 errors/warnings), `npm run build`, `git diff --check`, Impeccable detector (no findings). Codex's built-in browser verified layouts at 320, 390 and 1440 px, 52 px mobile action targets, menu open/close, keyboard roll state, project navigation and popup closing. DOM checks confirmed all badge outlines are solid black/2 px and duplicate faces are aria-hidden. Reduced-motion rules were inspected; the built-in browser has no media-emulation API.

The existing Playwright run started before implementation finished with 14 passing and 3 failing tests: two expect the obsolete mobile navigation label «Работы», and one compares textContent containing a `<br>` with a literal newline. These pre-existing expectations were left outside this visual change. Subsequent interactive verification used the built-in Codex browser as requested.
