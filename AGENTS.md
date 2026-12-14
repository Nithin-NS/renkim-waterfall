# Renkim Waterfall

Read [the client brief](references/creative-brief.md), [creative direction](docs/creative-direction.md), and [current progress](docs/project-progress.md) before changing the design.

- Work inside this Vue 3, TypeScript, and Vite application. Use `npm run build` to type-check and bundle.
- Preserve the client-supplied logo files and their aspect ratios. Maintain editable SVG text, named groups, and stable route IDs in the original artwork.
- Keep the homepage copy and controls outside the exportable SVG. Use the primary scene and the dedicated mobile geometry in `src/config/artwork.ts`.
- Keep channel paths and delivery-event paths visually distinct. Routing examples describe distinct communication requirements with alternative paths and corresponding report events.
- Use actual Renkim service language and qualitative outcomes. Keep the reporting illustration free of numerical claims.
- The artwork and motion are approved. Use the validation pipeline before adding any new deliverable, and record later approvals in `docs/project-progress.md`.
- Keep `/` focused on the Renkim masthead and hero. Match the verified live copy, brand typography and CTA destinations. The outcome indicators belong inside the hero.
- Keep homepage autoplay independent of pointer hover and viewport checks. Respect document visibility and system reduced motion. Keep the hero play/pause button available and scope opt-ins to the current page. `?motion=on` explicitly permits homepage motion for that URL. Keep the studio's independent playback preference on `/studio` or `?view=studio`, with deterministic rendering on `?view=motion`.
