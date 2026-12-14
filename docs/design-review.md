# Renkim design and motion review

The [homepage follow-up](homepage-review.md) documents the live Renkim reference capture, pointer-induced playback freeze, and final autoplay checks.

## Final delivery audit

The desktop and mobile renders were compared with the approved hierarchy, channel separation, grid, and type. Frontend Design and Unslop informed the final polish review. No creative changes were needed. The Hallmark scan was supplemented by Playwright. The 21st.dev review priorities and Impeccable’s published web audit were applied using the existing native controls, rendered evidence, and axe-core because the local skill launchers were unavailable.

The final axe audit covered homepage, studio, and standalone at 1440 and 390 px. It reported zero automated violations against the selected WCAG 2.0 and 2.1 A/AA tags. Manual SVG color-pair checks covered the engine gradient, reporting pulse, slate and white grounds, and primary action. The lowest checked principal SVG text pairing was 5.53:1. The earlier keyboard, reduced-motion, no-script, and narrow-width checks were rerun. These are scoped checks in Chromium, and production device and assistive-technology coverage remain outside the evidence.

Lottie JSON comparison used ten checkpoints per layout with lottie-web 5.13.0’s SVG renderer. The mean pixel error was at most 1.32/255 on desktop and 3.40/255 on mobile. The filmstrips confirmed the retained gradient, route sequence, dashes, ledger, labels, and outcomes. Both JSONs remained below 250 KB. dotlottie-web rendered the trial archives with different text styling, so the delivery contains the tested Lottie JSON and standalone SVG player. The approved project’s design was not changed to accommodate the optional container.

[Compliance checklist](compliance-checklist.md) · [Impeccable audit playbook](https://github.com/pbakaus/impeccable/blob/main/.pi/skills/impeccable/reference/audit.md)

## Phase 3 motion review

The motion follows a single visual idea. A document enters the existing open-orbit selector, the selector indexes through a short arc, and one route carries the packet. Each channel acknowledges a different example. The dashed return then moves independently toward the ledger. The approved shapes, typography, paint colors, and page hierarchy stay visible throughout.

- **Front-end Design and Unslop** shaped the motion hierarchy. The flow earns the movement, and the tertiary outcome accents stay bounded to mild color emphasis and a two-pixel icon lift. The final review tightened the intake handoff so its stationary packet does not compete with the traveling dispatch.
- **Hallmark** informed the visible pause control, offscreen and hidden-tab suspension, and reduced-motion fallback. The static lint found zero failures. Playwright supplied the renders because Hallmark’s Puppeteer dependency was unavailable.
- **21st.dev** informed the direct checks for native control semantics, focus, range keyboard behavior, and layout consistency. No local CLI or MCP connector was available.
- **Impeccable** informed the capture plan, the authored focal sequence, and the normal/reduced-motion comparison via its published motion playbook. The launcher and its dedicated reviewer were unavailable, so this pass used in-thread review of the Playwright evidence. [Impeccable motion playbook](https://github.com/pbakaus/impeccable/blob/main/.pi/skills/impeccable/reference/animate.md)

The nine desktop and mobile frames show intake, selector movement, each individual destination, reporting, outcomes, and the settled loop. The report stays legible on the 390 px canvas, and the stronger solid dispatch path reads separately from its dotted delivery return. The studio’s paused 3.95 s frame shows the middle outlet selected with the other two available. [Desktop filmstrip](../deliverables/motion-review/desktop-filmstrip.png) · [Mobile filmstrip](../deliverables/motion-review/mobile-filmstrip.png) · [Studio capture](../deliverables/motion-review/studio.png)

Playwright compared DOM presentation state and screenshot rasters at repeated, nonmonotonic times. State matched exactly. Minor Chromium raster variation remained below 0.0015 mean absolute channel error out of 255. The final captured frame at 9966.667 ms, exact 10,000 ms, and first post-boundary sample at 33.333 ms returned to the opening state. The two decoded H.264 seam frames had SSIM 0.999373. Keyboard scrubbing, pause, replay, speed selection, switching between studio views, and reduced motion passed.

The initial MP4 is a silent review render with the same vector scene and outcomes on the light presentation ground. Phase 4 still needs Lottie player and physical-device performance verification. [10-second review MP4](../deliverables/renkim-motion-preview.mp4)

## Contest-level static polish

The before renders made the sequence legible and gave the engine a memorable silhouette. Three visual conventions weakened the finish: a gauge with a generic cube at its center, three similarly weighted branches with three completed deliveries, and a chart that looked like sample SaaS data. This pass concentrates the visual weight on the choice the engine makes and follows that choice through to its receipt.

| Priority | Audit finding | Implemented refinement and rendered result |
| --- | --- | --- |
| P1 creative clarity | Equal route weights and three checkmarks implied that every channel had delivered. | The example follows email with a filled dispatch token, a stronger centerline, and a single receipt. SMS/MMS and print/mail retain quieter routes with open receipt ports. Shape and line weight distinguish the states as well as color. |
| P2 identity | Concentric strokes and an isometric cube resembled a stock telemetry gauge. | Three swept selector blades surround a packet that echoes the inlet document. A visible inlet meets the selector and a trace leads to the active outlet. The open orbit and chamfered chassis carry the original Renkim direction. |
| P2 cohesion | Heavy rails and identical raised plinths made the diagram read as three objects on stands. | Reduced the rail widths and drew more continuous curves for the two alternative branches. Thinner chamfered supports connect the objects at a common scale. |
| P2 icon quality | The large envelope and bubbles contained miniatures of themselves. The two envelopes relied too much on their labels to differentiate them. | Email uses a folded flap and routing mark. SMS and MMS use message lines and image content at the same stroke scale. Print and mail use a paper slot and an addressed, stamped mailpiece. The reusable interface glyphs are still available. |
| P2 responsive and reporting | The dark report header competed with the engine. The rising chart suggested an unexplained trend, and phone readers had to scroll farther to reach it. | An inset delivery ledger repeats the selected and available states. The lighter header shifts emphasis to the engine, and the shorter phone cascade brings the report 20 SVG units closer. Larger reporting type improved the low-density desktop render and the 390 px capture. |
| P3 implementation | Stray plus signs existed as text nodes in three vector groups. Some editable artwork descriptions lacked an explicit accessible association. | Removed the stray text, associated the scene description, and added a browser check that completion marks appear only on the chosen route. |

The detailed report silhouette and high visual weight of the original ending were effective from a distance. The refined ending uses a quieter header and lets the blue receipt supply the visual endpoint. The left-hand copy block, business outcomes, client lockup, and contact action retain their hierarchy. The short labels fit both shipped compositions. At 320 px, secondary SVG labels remain compact and the scene also provides a concise accessible description.

### Review evidence

- Desktop at 1440 × 900. [Before](design-captures/before-polish/homepage-desktop.png) · [Refined](../deliverables/homepage-desktop.png)
- Mobile at 390 × 844, captured full-page. [Before](design-captures/before-polish/homepage-mobile.png) · [Refined](../deliverables/homepage-mobile.png)
- After inspection also included the [artwork studio](../deliverables/artwork-studio.png) and the [responsive captures](design-captures).
- Playwright passed 320, 375, 390, 768, 1024, 1280, 1440, and 1920 px. It checked artwork bounds, label size, the two-line desktop headline, selection state, mobile keyboard navigation, fullscreen, component selection, a download, and the no-script fallback. These were Chromium desktop and emulated viewport checks.

### Technical quality and motion readiness

| Dimension | Assessment after polish |
| --- | --- |
| Accessibility | 3/4. Semantic SVG, explicit name and description, static fallback, focus and keyboard coverage, and sampled text contrasts. Physical device and assistive-technology coverage remains open. |
| Performance | 4/4 for the static scene. Both masters are under 10 KB, the vector has zero filters, and the studio remains dynamically loaded. Playback performance belongs to Phase 3. |
| Theming | 4/4 within the light-surface brief. The supplied brand blue is still `#0076C0`, referenced through the artwork palette. The reporting title uses dark ink on an ice-blue surface. |
| Responsive design | 3/4. Dedicated phone geometry and all specified widths passed in Chromium. The smallest phone labels warrant a physical-device reading check before a production launch. |
| Implementation integrity | 3/4. Shape and text assets are editable, stable dispatch and return IDs are retained, and exports match the studio. The local Impeccable detector was unavailable, so this rating uses source, rendering, and Playwright checks. |

The selector blades are individually named paths. The packet, outlet, guide paths, receipt marks and ledger rows can be timed as separate beats. The static master uses simple SVG paths, strokes, gradients and opacity. Verify the exporter’s support for dashed return paths, gradient appearance, text metrics and route timing across both masters in Phase 3. Lottie playback has yet to be validated.

### How the workflows were applied

- **21st.dev Review** covered controls, semantics, responsive risk, design-system consistency, and retained behavior. The CLI and MCP connector were unavailable, so the checks ran directly in Playwright and source.
- **Frontend Design** tested whether the hero could belong to another routing product. The paper-derived packet, selector, and stamped mailpiece tie it more closely to Renkim’s print-and-digital service.
- **Unslop** used a before-and-after polish pass across spacing, palette, glyphs, type, composition and visual detail. Rich color belongs to the selector and the chosen route.
- **Hallmark** used in-place polish, the kept-elements sweep, and a second screenshot read. Playwright provided renderer evidence because Hallmark’s Puppeteer dependency was unavailable. The kept-elements scanner interpreted three removed icon component props as fields, and reported the retired orbit gradient ID. Both changes are recorded in the stylesheet.
- **Impeccable** was unavailable locally. The published web audit, craft floor, and polish playbooks informed the five-dimension check and the order of fixes. [Audit](https://github.com/pbakaus/impeccable/blob/main/.pi/skills/impeccable/reference/audit.md) · [Craft floor](https://github.com/pbakaus/impeccable/blob/main/.pi/skills/impeccable/reference/craft-floor.md) · [Polish](https://github.com/pbakaus/impeccable/blob/main/.pi/skills/impeccable/reference/polish.md)

## Initial static review

The dispatch chassis is the primary visual. Its circular geometry carries the client reference through the routing layer. The lighter outlets use three recognizable objects at a common scale. The report sits at the end of a separate dotted event network and uses a schematic chart with no axis values or numerical claims.

## Workflows used

| Skill | Application |
| --- | --- |
| 21st.dev UI Build and UI Review | Public catalog precedents for editorial copy/visual balance and responsive navigation, then implementation in Vue with native controls. The review covered interaction names, keyboard use, density, resizing, and consistency. The local CLI and MCP integration were unavailable. |
| Frontend Design | Compared three compositions, concentrated visual weight in the instrument, and used a compact technical display face with a plain body face. |
| Unslop | Reviewed the rendered spacing, color, icons, copy, type, layout, detail, visual and motion in sequence. Kept the framing quiet, reduced copy to a headline and one sentence, tied the artwork surfaces to workflow stages, and used subtle structural depth. |
| Hallmark | Applied custom direction, brand extraction, scaffold, token sweep, CSS lint, and in-thread hero and finish review. Playwright provided the rendered review because Hallmark’s Puppeteer dependency was unavailable. |
| Impeccable | Its installed skill could not be located. Spacing, type, contrast, responsive behavior, and accessibility were reviewed in the same rendered pass. |

## Findings and refinements

- The first desktop paragraph ended with an isolated word. Widened its measure to 36 characters for a calmer two-line reading shape. At 1920 px the display type introduced a third headline line, so the display scale now stops at 76 px.
- The first phone rendering put the print and mail caption against its confirmation mark and packed the reporting return lines under the labels. Reduced channel label size by one SVG unit and extended the report leg to restore separation.
- The long master title clipped in the native studio selector. The option now reads “Complete cascade.” The full artwork title remains in the SVG metadata.
- The masthead now uses a smaller derivative of the original logo at the exact aspect ratio. The supplied source remains available separately.
- The mobile reporting and delivery labels are compact at 320 px. The narrow composition preserves the native SVG text and exposes a spoken summary of the whole scene.

## Verification

Playwright checked widths of 320, 375, 390, 768, 1024, 1280, 1440, and 1920 px. Checks covered page overflow, SVG geometry bounds, headline line count at large widths, keyboard opening and closing of the mobile navigation, visible downloads, preview background and canvas controls, the component picker, fullscreen, and a script-free fallback. The CTA fits within an 800 px desktop fold. Final preview images were inspected visually. [Review captures](design-captures), [Homepage and studio screenshots](../deliverables)

Representative contrast ratios are 13.76:1 for heading ink on slate, 7.05:1 for secondary text on slate, 6.85:1 for the primary button, and 13.69:1 for white text on the dark reporting header. These are spot checks for the principal text surfaces.

Hallmark lint returned zero failures. The remaining warnings are false positives for numeric formatting in prose and the dynamic fullscreen label. That button has a no-wrap rule and fits at the smallest checked width. The installed Playwright workflow supplied the browser and screenshot evidence.

The vector geometry uses export-friendly shapes, paths, gradients, line dashes, opacity, and transforms. Font and route-motion fidelity still require player testing in the animation phase.
