# Design system

| Role | Value |
| --- | --- |
| Brand blue | `#0076C0`, sampled from the supplied service wordmark |
| Chassis | Dark `#071F35`, deep `#092F50`, bevel `#075187` |
| Text | `#112A40` on the page, `#152C42` in the artwork |
| Secondary text | `#3E576D` on the page, `#415B72` in the artwork |
| Substrates | White, slate page `#F4F8FB`, ice `#DDECF7` |
| Route and reporting | Brand blue for emphasis, pale rail for availability, dashed muted-blue for status return |
| Display and body | Bahnschrift for its compact instrument lettering. Segoe UI for body and artwork, with local fallbacks. |
| Spacing | 4 px base. The site uses 16–48 px rhythm, capped at a 1336 px container. |
| Corners | 6 px controls, 10 px preview frame, angular chamfers in the instrument |
| Strokes | 1 px surface and border details. 1.6 on the 24-unit glyphs. 1.5 for route centerlines. |
| Depth | Layered SVG shapes, an enamel gradient, and solid selector blade faces. Subtle shadow limited to the open mobile navigation. |
| Timing | 160 ms ease-out for action feedback. A 10-second sequence uses eased emphasis and linear distance along guides. Terminal and outcome travel stays at or below 2 px in their source coordinate spaces. |

Page tokens live in [tokens.css](../src/styles/tokens.css). Artwork tokens and viewBoxes live in [artwork.ts](../src/config/artwork.ts). The export serializes the artwork palette as presentation attributes for editors that have limited CSS custom-property support.
