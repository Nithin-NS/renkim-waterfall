# Final compliance checklist

The approved artwork and ten-second motion provided the comparison baseline. The acceptance checks below combine browser tests, frame inspection, and independent media decoding. The files are staged for client delivery and have not been sent externally.

| Client brief requirement | Status and evidence |
| --- | --- |
| Premium homepage hero with an original, understated enterprise visual language | Complete. The approved chassis, segmented selector, matte surface, quiet negative space, and restrained blue palette remain intact. Desktop and mobile screenshots are included. |
| Show an organization’s customer communications entering the workflow | Complete. Input document stack, data packet and route remain visible in the static scene. A packet traverses the inlet for each animated example. |
| Explain intelligent orchestration and cascading progression without literal water | Complete. Each example traces one selected solid dispatch path, then a separate dotted return. The illustration uses an engineered routing metaphor. |
| Represent email, SMS, MMS, print and mail | Complete. Three terminal groups carry all five channels. Email, SMS, MMS, print and mail each have a separate SVG icon. |
| Avoid the implication that every recipient receives every channel | Complete. Three distinct packet examples and exclusive dispatch states were verified in Playwright. |
| Make the solution understandable within approximately five seconds | The copy and all labeled channels are available from the opening frame. The email and messaging examples begin within five seconds. A timed audience comprehension study was outside this review. |
| Show reporting and delivery visibility | Complete. Route-specific receipts return to a schematic event ledger in the illustration. |
| Reflect less complexity, lower costs, greater control, improved efficiency and greater visibility | Complete. All five outcomes have their own SVG graphics and a restrained emphasis in the sequence. The artwork contains zero unverified figures or performance statistics. |
| Smooth, understated 8–12 second seamless loop with no audio | Complete. 10,000 ms browser timeline. Verified state at both sides of the seam. MP4 and WebM have 300 frames at 30 fps and no audio tracks. |
| Transparent, scalable, responsive right-hand illustration | Complete. Standalone SVG player, Lottie JSON, SVG masters, PNGs, and VP9 WebM support transparency. The two MP4s and GIF use the presentation ground. Demo artwork appears to the right at desktop widths and has a dedicated stacked phone layout. |
| Mobile readability and robust static composition | Complete for tested Chromium layouts, 320 through 1920 px. Artwork labels, hero copy, and outcomes are available in the opening pose. The standalone and homepage support no-script viewing and reduced motion. Physical-device legibility verification remains open for deployment. |
| Web-ready Lottie JSON, .lottie, or approved equivalent | Complete with desktop and mobile Lottie JSON plus a standalone SVG/JavaScript alternative. The two JSONs were compared against ten rendered reference frames per layout using lottie-web 5.13.0’s SVG renderer and have native vector and live text layers. |
| Editable source project, SVG or Illustrator artwork, reusable graphics | Complete. Vue, TypeScript, SVG, editable text, named components, motion timeline, and export scripts are delivered. Two SVG masters and 19 separate component SVGs are included. Illustrator-format source was unnecessary because SVG is supported by the brief. |
| Static PNG and SVG versions | Complete. Desktop PNG 2280 × 1716 and mobile PNG 1408 × 2024 have verified alpha. Both SVGs retain live text. |
| Presentation video and actual animated submission preview | Complete. Silent 1920 × 1080 H.264 MP4, plus an optional silent 3840 × 2160 H.264 MP4. Both were independently decoded and their seam frames compared. |
| Desktop and mobile presentation screenshots | Complete. Full-page PNGs at 1440 px desktop and 390 px mobile. |
| Basic website implementation instructions | Complete. Includes a local offline entry point, Lottie embedding example, player controls and reduced-motion behavior, and regeneration commands. |
| Commercial transfer and third-party disclosure | Editable original source, runtime notices and AI assistance disclosure are included. Formal rights transfer is governed by the client agreement. Client logos retain their existing rights and platform fonts are referenced without distributing font binaries. |
| Up to two rounds of reasonable refinements | Static and motion reviews were completed and approved before final exports. Any remaining contractual refinement allowance should be confirmed with the client. |
| Supplied reference materials and originality | Complete. Both logos and all three videos were analyzed. The illustrated paths, shapes, terminals, and UI were authored for this project. Final media were encoded from the editable artwork. |

## Optional formats

| Format | Disposition |
| --- | --- |
| 4K MP4 | Included and independently decoded. |
| Transparent WebM | Included. VP9 alpha plane decoded with transparent corners and opaque artwork. The target site should keep a fallback for browsers with limited alpha-video support. |
| Animated GIF | Included. 720 × 405, 150 frames, continuous loop. GIF timing rounds the duration to 9.99 s and its palette is optimized for preview use. |
| dotLottie | Excluded. Both v2 archives loaded in the official dotlottie-web 0.83.2 player, which substituted the live system font styling and failed the text comparison. Use the verified JSON with lottie-web or the standalone player. Any revised font strategy for dotLottie needs client approval and another visual check. |

## Verification scope and approvals

- The approved visual design and motion are the delivery baseline. Lottie’s live-text layout and antialiasing can vary from inline SVG, particularly at phone scale. Segoe UI is a system dependency and is not bundled. The standalone SVG path is recommended when closest typography and exact-time matching are required.
- The homepage, studio, and standalone passed the selected axe WCAG A/AA rules at desktop and mobile widths with zero automated violations. Automated SVG contrast results were supplemented by manual paint-pair checks. The lowest checked principal SVG text pairing was 5.53:1 on the lightest engine surface. This review does not cover all combinations of devices, screen readers, environments, or custom hosting conditions.
- Obtain an approved vector logo if future applications require the official logo inside a fully vector scene. The editable cascade is already vector. The official raster lockup is separate in the homepage and source.
- Before deployment, confirm production headline copy, placement, device coverage, and any client-specific font and rights terms. The review package does not publish or replace a live site.
