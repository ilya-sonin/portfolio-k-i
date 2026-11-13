# Hero photo reveal — 2026-11-13

The hero monogram now plays a staged reveal. Hover, keyboard focus or tap shows «Катя» and «Илья» as before; after 0.8 s in that state the names dissolve and two grey photo mocks rise into their slots — one under each name, the blue ampersand unchanged. Leaving the control returns the monogram. The cards are placeholders for the team portraits: 9:16 portrait, `#c7c7c2` fill, 2 px black outline, 20 px radius, tilted ±2° at rest, 74 % of the wordmark row height (225 × 384 px at 1440, 93 × 159 px at 390).

Implementation stays small: CSS runs both stages, one 0.8 s timer toggles `.is-photographed` on the wordmark, and the GSAP entry tween for `.wordmark-name` now clears its inline `opacity`/`transform` so the reveal state can actually hide the names.

Frame-by-frame check (Playwright video, 25 fps, 1440×900): names settle at 0.42 s; the swap starts at 0.80 s; the names are gone at 1.13 s; both mocks reach opacity 1 at 1.45 s. No layout shift on any frame — `.hero-bottom` keeps y = 652 and `scrollWidth` stays 1430 against a 1440 viewport. The same stages were captured at 1024, 768 and 390; on a phone the mocks sit inside the name band, clear of the mint sticker and the hint. Keyboard focus matches hover, and under reduced motion both stages resolve instantly (opacity 1 within 50 ms of the class change, no residual transform).

Verification: `npm run check` (0 errors/warnings), `npm run build`, Impeccable detector (no findings), and 20/20 Playwright scenarios including the new staged-reveal test and the updated touch test.
