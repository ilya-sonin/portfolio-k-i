# Hero photo reveal — 2026-11-13

The hero monogram now plays a staged reveal. Hover, keyboard focus or tap shows «Катя» and «Илья» as before; after 2 s in that state the names dissolve and two grey photo mocks rise into their slots — one under each name, the blue ampersand unchanged. Leaving the control returns the monogram. The cards are placeholders for the team portraits: 4:3, `#c7c7c2` fill, 2 px black outline, 20 px radius, tilted ±2° at rest.

Implementation stays small: CSS runs both stages, one 2 s timer toggles `.is-photographed` on the wordmark, and the GSAP entry tween for `.wordmark-name` now clears its inline `opacity`/`transform` so the reveal state can actually hide the names.

Frame-by-frame check (Playwright video, 25 fps, 1440×900): names settle at 0.42 s; the swap starts at 2.04 s; both mocks reach opacity 1 at 2.55 s. No layout shift on any frame — `.hero-bottom` keeps y = 652 and `scrollWidth` stays 1430 against a 1440 viewport. The same stages were captured at 1024, 768 and 390; on a phone the mocks are 38 % wide and sit inside the name band. Keyboard focus matches hover, and under reduced motion both stages resolve instantly (opacity 1 within 50 ms of the class change, no residual transform).

Verification: `npm run check` (0 errors/warnings), `npm run build`, Impeccable detector (no findings), and 20/20 Playwright scenarios including the new staged-reveal test and the updated touch test.
