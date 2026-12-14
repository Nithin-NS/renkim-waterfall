# Export strategy

## Static phase

The static masters and PNGs are in [public/deliverables](../public/deliverables). Standalone channel glyphs, outcome indicators, and graphic groups are in its `assets` folder. The SVG takes its geometry and text from the exact rendered Vue artwork. The HTML logo sits outside the master so the master contains original editable vector artwork and live text. Use the client’s separate logo files for branded contexts.

## Phase 3 review video

[The initial MP4](../deliverables/renkim-motion-preview.mp4) was rendered with Playwright at exact timeline positions and encoded with FFmpeg’s libx264 encoder. The preview is 1920 × 1080, 30 fps, 300 decoded frames, 10.00 seconds, and silent. The render begins at frame zero and omits a duplicate 10,000 ms boundary frame.

## Final pipeline

| Command | Output and validation |
| --- | --- |
| `npm run export:static` | Editable desktop/mobile SVG, alpha PNGs, and 19 separate vector assets. Color tokens are resolved into SVG presentation attributes and text stays editable. |
| `npm run export:lottie` | Browser samples at 30 fps produce native vector layers and live text. Straight segments, Béziers, arc conversion, dashes, gradient projection, and transforms are translated into Lottie properties. Bounded-error keyframe compression removes redundant samples without changing the approved source. |
| `npm run check:lottie` | lottie-web’s SVG renderer compares ten checkpoints against the live source per layout, including the opening, all selected channels, reporting, outcomes, and the seam. This also creates dotLottie v2 candidates and tests them in the official player. |
| `npm run export:standalone` | A classic-script bundle from the same Anime.js sampler and SVG renderer, plus motion-ready SVGs and a responsive HTML entry point with inline fallbacks. |
| `npm run export:video -- 1080p` and `npm run export:video -- 4k` | 300 Playwright screenshots at exact timestamps and FFmpeg encoding to 30 fps H.264 on the approved slate background. 4K uses double pixel density at the same logical size. |
| `npm run export:video -- webm` | Same composition at 1080p with the page ground removed and VP9 alpha encoding. Validates mixed opaque and transparent pixels using the decoder’s alpha plane. |
| `npm run export:gif` | Palette-optimized 720 × 405 GIF preview from the deterministic MP4, 150 frames and a continuous loop. Format timing quantizes the 10-second duration to 9.99 seconds. |
| `npm run check:media` and `npm run check:final` | Decoding, frame count, formats, resolution, H.264 seam comparison, alpha, offline standalone, responsive presentation PNGs, and accessibility checks. |
| `npm run package:delivery` | Assemble the verified outputs, implementation guides, editable project, third-party notices, checksum manifest, and ZIP. |

Work files and failed candidates live under `deliverables/.export-work`. The package includes only validated assets. The desktop Lottie is 203,552 bytes raw and 12,484 bytes gzipped. The mobile Lottie is 199,776 bytes raw and 12,084 bytes gzipped. Enable HTTP compression for JSON on the production host. The official dotLottie player rendered both archives but substituted the approved typography, so the test archives stay out of the package. The ZIP includes the tested lottie-web SVG renderer for the JSON files.
