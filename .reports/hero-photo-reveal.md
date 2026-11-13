# Hero photo reveal — 2026-11-13

The hero monogram plays a three-part reveal. Hover, keyboard focus or tap shows «Катя» and «Илья» letter by letter, each letter hopping up with squash-and-stretch and a 55 ms stagger. After 1.3 s the letters hop away and two grey photo mocks jump into their slots with an overshoot; each mock releases a mint or lavender sticker dot that flies out of its inner corner and fades. The blue ampersand stays put, and leaving the control returns the monogram. The cards are placeholders for the team portraits: 9:16 portrait, `#c7c7c2` fill, 2 px black outline, 20 px radius, 74 % of the wordmark row height (225 × 384 px at 1440, 93 × 159 px at 390).

The letter bounce follows the common per-letter staggered-delay pattern collected in Alvaro Trigo's bouncing-text references (pens 5 and 33), rebuilt as CSS keyframes in the site's own sticker language. The flying dot is the site's motif: a 2 px outlined circle in the nearby sticker colour (mint on the left, lavender on the right).

Implementation stays small: letters are plain spans in the Astro markup, all stages are CSS keyframes, one 1.3 s timer toggles `.is-photographed`, and the GSAP entry tween for `.wordmark-name` clears its inline `opacity`/`transform` so the reveal state can hide the names.

Frame-by-frame check (Playwright video, 25 fps, 1440×900): names settle after their hop; the swap starts at 1.30 s; the letters are gone at 1.60 s; both mocks reach opacity 1 at 1.95 s, and the dots peak above the cards around 1.85 s. No layout shift on any frame — `.hero-bottom` keeps y = 652 and `scrollWidth` stays 1430 against a 1440 viewport. The same stages run at 1024, 768 and 390; on a phone the mocks sit inside the name band, clear of the mint sticker and the hint. Keyboard focus matches hover, and under reduced motion every stage resolves instantly.

Verification: `npm run check` (0 errors/warnings), `npm run build`, Impeccable detector (no findings), and 20/20 Playwright scenarios including the staged-reveal test and the updated touch test.
