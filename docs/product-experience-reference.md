# MSAI product experience — design reference

Saved for future product-page design work (19 December 2026).

- [PrettySites](https://prettysites.io): interactive layout and prompt inspiration.
- [Gemini](https://gemini.google.com): product-shot ideation; verify the accuracy and rights of generated assets before publication.
- [Spline](https://spline.design): interactive 3D inspiration and authoring. Prefer locally exported assets, not third-party runtime tracking.
- [Motion](https://motion.dev): smooth, restrained transitions; honour reduced motion.
- [Claude Code](https://claude.com/product/claude-code): assisted implementation and review.

Production remains GB10 / MSAI Host only; no GitHub Actions or third-party hosting. Existing MSAI assets and validated product specifications are authoritative. Keep primary calls to action and product information available without WebGL. No external runtime dependencies were added by this update.

## Acceptance

Build/type-check each app, run the Modular unit and asset tests, then run `modular/scripts/mobile-audit.mjs` with the installed Playwright Chromium on GB10. Use `GROUP_URL` and `MODULAR_URL` for staged local candidates; use `SHOTS_DIR` to retain homepage screenshots. Examine mobile navigation, overflow, the 2/4 MW switcher and local renderer fallbacks. Do not promote without passing release gates.
