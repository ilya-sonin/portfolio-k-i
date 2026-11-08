# Button motion — 2026-11-08

Inspected https://slush.app/ in the Codex in-app browser. Read rendered CSS and observed the keyboard focus animation (the reference shares hover/focus selectors).

Matched the reference's 500px perspective, 85° outgoing/-90° incoming X rotations, ±2em vertical and -6em depth travel, 750ms rotation, 850ms translation, 150/75ms opacity, and elastic linear() curve with a 1.1424 peak. Original hit areas stay stationary. The front label has its own -0.75em travel.

Applied the shared effect to CTA/navigation/text actions, portfolio detail labels, menu/close controls, service headings and process-step titles. The hero name disclosure retains its dedicated reveal interaction. Duplicate faces remain aria-hidden; reduced motion removes spatial movement.

Regression tests check actual animated overshoot, hover reversal, stable hit area, keyboard feedback and reduced motion. Existing mobile navigation test now uses the actual “Портфолио” label; service tests select the semantic summary element rather than duplicated visual text.

Validation: `npm run check` (0 errors/warnings), `npm run build`, Impeccable detector (no findings), and all 19 Playwright scenarios passed across the full run and focused rerun. The full run had 17 passes and two stale summary-role selectors; both corrected scenarios passed in `npx playwright test tests/site.spec.ts --grep 'core customer|without JavaScript'`. Verified live reference/local focus animation, service expansion, portfolio navigation, dialog opening/closing in the built-in browser. No deployment performed.
