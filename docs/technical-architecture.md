# Technical architecture

- `src/components/hero` holds the inline SVG scene and the homepage demonstration.
- `src/components/artwork`, `channels`, and `reporting` hold reusable SVG groups. `artwork/icons/glyphs.ts` is the source for both interface icons and independent icon exports.
- `src/config/artwork.ts` stores the scene coordinates for each viewport, including the dispatch and reporting guide paths. Channel order is consistent across the two layouts.
- `src/components/outcomes` holds the homepage outcome strip. The same outcome labels and glyph names populate the studio and the standalones.
- `src/components/preview` holds the independently loaded studio, responsive selection, downloads, playback controls, and clean motion-review canvas.
- `scripts/export-static.mjs` reads the rendered SVG roots, resolves paint tokens, preserves editable text, and renders the PNGs with Sharp. Browser snapshots are created by `scripts/check-visual.mjs`.

SVG components have named groups and purpose-specific element IDs. Each page renders one complete composition at a time. A future embed with repeated inline masters will need per-instance ID prefixes for references such as engine gradients. External SVG images have distinct SVG documents.

## Motion architecture

- [cascadeTimeline.ts](../src/animation/cascadeTimeline.ts) defines the three timed dispatches, the exact 10-second boundary, and the report and outcome keyframes. Anime.js 5.0.1 interpolates plain numeric objects on a paused timeline. Sampling seeks directly to the requested millisecond without depending on past frames or timers.
- [renderCascade.ts](../src/animation/renderCascade.ts) maps those values to the authored SVG guides and presentation attributes. It caches elements and path lengths once per composition, writes only the transient artwork states, and skips redundant updates during the still portions. The viewBox and the page layout never animate.
- [useCascadePlayback.ts](../src/composables/useCascadePlayback.ts) drives the same sampler from a requestAnimationFrame clock per component instance. The homepage starts on mount when motion is permitted and continues with the pointer over the SVG or the illustration lower on the page. A hidden document suspends the clock. In system mode, enabling reduced motion restores the resting frame. The homepage resumes when the preference is lifted if playback is still requested. Studio playback stays paused. Explicit homepage permission, the `?motion=on` demo URL, and the studio preference each apply to their own view. Studio users can inspect individual frames in any mode.
- The review route exposes `window.renkimMotion.seek(ms)` after mount and stays paused. It includes the same SVG and outcome strip as the interactive views. Static exports use the studio’s `static=1` route and preserve the approved SVG geometry independently of the timeline.

## Export architecture

[The Lottie exporter](../scripts/export-lottie.mjs) samples the actual approved timeline in Chrome. It converts live SVG elements and the outcome strip into native shape and editable text layers. Shape transforms, style, stroke and opacity are separate keyframe properties. The tool simplifies scalar and vector tracks within property-specific error budgets. It retains the 300-frame range and original stacking order.

[The standalone exporter](../scripts/export-standalone.mjs) reuses the production SVG component markup and bundles the exact same timeline and renderer with an independent player. There is zero dependency on Vue at runtime. The final folder comprises platform-neutral media formats, the standalone source, and the complete editable Vue project. Formats are validated separately because text and alpha support vary across players.
