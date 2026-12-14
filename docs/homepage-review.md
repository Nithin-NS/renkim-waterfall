# Homepage autoplay and Renkim brand review

## Playback diagnosis

The homepage was already mounting the inline `WaterfallHero` SVG and constructing its Anime.js 5.0.1 sampler after the SVG refs were ready. It rendered a changing pose with the pointer outside the artwork. Parking the pointer over the figure left the engine, intake and dispatch unchanged over eight successive samples. Moving the pointer away resumed immediately. The handler set `blocked` from `pointerenter`, and the shared clock required that flag to be false. A separate reduced-motion test held the same resting pose by design. The studio and deterministic export did not cause the homepage freeze.

The homepage starts its own shared-composable clock on mount when motion is permitted and advances independent of pointer position or the figure’s intersection with the viewport. A hidden browser tab suspends the clock. The system reduced-motion setting restores frame zero in the default mode. Normal playback resumes when the preference is lifted if the visitor has left playback enabled. The studio keeps explicit controls, a viewport observer, and its own isolated clock. The dedicated exact-time export route still uses the same authored renderer and timeline. A favicon link now points at the supplied wordmark derivative, resolving the unrelated missing resource response seen at baseline.

## Measured live design

Chrome captured the [desktop](../deliverables/homepage-review/reference-desktop.png), [mobile](../deliverables/homepage-review/reference-mobile.png), [desktop menu](../deliverables/homepage-review/reference-desktop-menu.png), and [mobile menu](../deliverables/homepage-review/reference-mobile-menu.png) reference layouts. Measurements and URLs are included in the reference style JSON files. [Live Renkim homepage](https://renkim.com/)

| Element | Live observation and implementation |
| --- | --- |
| Masthead | 121 px tall at the tested widths. The supplied wordmark measures about 231 px wide at 1440 and 189 px at 390. Four centered desktop disclosure groups follow the existing link structure. The responsive header uses the compact hamburger from 1023 px down. |
| Mobile navigation | A full-viewport blue menu with white labels, thin separators, chevrons, and a close button. The local menu uses a native modal dialog, keyboard dismissal and the supplied full-color logo on white to preserve its original colors. |
| Header actions | The reference’s horizontal blue Contact action is reproduced. Schedule A Call sits in the header action group here and in the mobile menu, using the live contact destination. The live floating schedule rail and social links were omitted to keep the approved illustration area clear. |
| Typography | Live Plus Jakarta Sans variable Latin weights, headline ink `#231F20`, weight 700 and line-height 1.2. The live full-width desktop heading is 89 px. The local split layout scales it to 36–68 px, with a compact phone scale so the illustration starts higher on short displays. Supporting text uses the observed 19 px, 28.5 px line height and muted charcoal. |
| Hero actions | Contact us uses `#00FF84` and dark text and changes to brand blue with white text on hover. Services uses `#0076C0` and white text and changes to royal blue on hover. Both use 17 px weight 500 text, a transparent 1 px border, a 13 px radius, and 300 ms paint transitions. Narrow phones reduce horizontal padding. Each uses the exact live destination. |
| Hero composition | White page, centered hero copy above the artwork on mobile, generous side-by-side desktop layout, and no printed wave background. The five approved outcome indicators sit in the animation figure. A single playback button sits below the outcome row. |

## Evidence and review scope

- [Homepage desktop](../deliverables/homepage-review/homepage-desktop.png), [desktop menu](../deliverables/homepage-review/homepage-desktop-menu.png), [homepage mobile](../deliverables/homepage-review/homepage-mobile.png), and [mobile menu](../deliverables/homepage-review/homepage-mobile-menu.png).
- [Autoplay evidence](../deliverables/homepage-review/autoplay-evidence.json) records the requested 0, 1, 2, 3, 5, 7, 9, 10, 12 and 20 second samples and a 21.3 second third-cycle dispatch. These are live browser samples, with actual observed times recorded alongside requested times. An [exact startup frame](../deliverables/homepage-review/autoplay-exact-00s.png) uses a separately held browser clock. The 9-second emphasis is in the outcome row below the SVG.
- [Homepage MP4](../deliverables/homepage-review/homepage-autoplay.mp4) is a separate 1920 × 1080 capture from the homepage’s own clock stepped by Playwright, then encoded and decoded with FFmpeg. It contains 300 frames at 30 fps with no audio. Decoded samples from across the clip differed.
- Chrome verified 1920 × 1080, 1440 × 900, 1280 × 800, 1024 × 768, 768 × 1024, 390 × 844, 375 × 812 and 320 × 568 with zero console errors. Real-time and deterministic regression checks cover motion, reduced motion, keyboard navigation, the loop seam, and studio playback.
- Export regression checks covered deterministic SVG rendering, static vectors and PNGs, Lottie JSON playback on desktop and mobile, and FFmpeg decoding of the existing 1080p MP4, 4K MP4, transparent WebM, and GIF. Desktop and mobile dotLottie candidates again failed label parity in the official player and remain excluded from the delivery archive.
- Frontend Design guided the split layout and typography fit. Unslop guided the removal of the demo chrome, extraneous copy and decorative treatments. Hallmark’s static sweep recorded zero failures. Its remaining notes covered the exact requested three periods, the reference menu edge and shadow, a numeric style heuristic on outcome labels, and disabled styling for controls with no disabled state. Playwright covered the rendered checks because Hallmark's Puppeteer dependency was unavailable. 21st.dev’s review priorities and Impeccable’s published polish and accessibility guidance were applied manually because the local executables were unavailable. [Impeccable polish](https://github.com/pbakaus/impeccable/blob/main/.pi/skills/impeccable/reference/polish.md)

The homepage offers a keyboard-accessible pause and resume button and starts at rest when reduced motion is requested. In that mode, **Play animation** grants permission for the current page. The `?motion=on` URL grants the same permission when the page loads. The prior MP4 is a capture of the homepage before this control was added.

## Changed files

- Homepage and routing — `index.html`, `src/main.ts`, `src/App.vue`, `src/components/hero/HomepageDemo.vue`, `src/components/hero/RenkimHeader.vue`, `src/components/hero/RenkimMenu.vue`, `src/config/renkimNavigation.ts`, `src/components/preview/ArtworkPreview.vue`.
- Shared playback — `src/composables/useCascadePlayback.ts`.
- Styling and font — `src/style.css`, `src/styles/renkim-homepage.css`, `src/styles/tokens.css`, `src/assets/fonts/plus-jakarta-sans-latin.woff2`, `src/assets/fonts/OFL-Plus-Jakarta-Sans.txt`.
- Verification and capture — `package.json`, `scripts/inspect-homepage-reference.mjs`, `scripts/check-homepage.mjs`, `scripts/check-visual.mjs`, `scripts/check-motion.mjs`, `scripts/render-motion-preview.mjs`.
- Documentation — `AGENTS.md`, `README.md`, `docs/homepage-review.md`, `docs/project-progress.md`, `docs/design-review.md`, `docs/technical-architecture.md`, `docs/implementation-guide.md`, `docs/asset-licensing.md`.
