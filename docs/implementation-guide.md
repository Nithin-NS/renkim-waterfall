# Implementation guide

## Choose a website format

Use the standalone SVG player for the closest match to the approved implementation. Copy the entire `01-Web/Standalone` directory and serve `index.html` on its own route or embed it with a titled iframe. It also opens directly from disk. The player switches to the dedicated mobile SVG at 560 px, pauses out of view and when the browser tab is hidden, honors reduced motion, and exposes a manual pause button. Its script is bundled locally and makes zero network requests. The player runs through `window.renkimMotion` and exposes `play()`, `pause()`, and `seek(ms)`.

```html
<iframe src="/waterfall/index.html"
        title="Renkim Intelligent Omnichannel Waterfall"
        width="100%" height="760"
        style="border:0" loading="lazy"></iframe>
```

Choose an iframe height appropriate to the slot and viewport. Use the source Vue component or direct SVG mounting if the parent layout needs the iframe’s height to follow the artwork automatically.

For an existing Lottie integration, serve the two JSON files and the supplied lottie-web SVG player. The animation data is transparent and uses the system font stack from the approved artwork. Keep each JSON’s aspect ratio, provide a light backing surface, and expose a pause control for autoplay. Use a static SVG picture under reduced motion or while the player loads. The artwork and outcomes are already in the JSON.

```html
<div id="cascade" role="img" aria-label="Renkim routes individual customer messages to selected channels and reports their delivery">
  <picture>
    <source media="(max-width: 560px)" srcset="/waterfall/renkim-cascade-mobile.svg">
    <img src="/waterfall/renkim-cascade.svg" alt="The customer communication workflow from routing to reporting." style="width:100%;height:auto">
  </picture>
</div>
<button id="cascade-pause" type="button" hidden>Pause animation</button>
<script src="/waterfall/lottie_light.min.js"></script>
<script>
  const host = document.querySelector('#cascade')
  const pauseButton = document.querySelector('#cascade-pause')
  const fallback = host.querySelector('picture')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const mobile = matchMedia('(max-width: 560px)')
  let player
  let mount
  let visible = false
  let wantsPlayback = true
  const sync = () => {
    if (!player?.isLoaded) return
    if (visible && wantsPlayback && !document.hidden) player.play()
    else player.pause()
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  observer.observe(host)
  document.addEventListener('visibilitychange', sync)

  function loadCascade() {
    player?.destroy()
    player = undefined
    mount?.remove()
    pauseButton.hidden = true
    fallback.hidden = false
    if (motion.matches) return
    mount = document.createElement('div')
    mount.hidden = true
    mount.style.aspectRatio = mobile.matches ? '354 / 652' : '1168 / 868'
    host.append(mount)
    const filename = mobile.matches ? 'renkim-cascade-mobile.json' : 'renkim-cascade-desktop.json'
    const animation = lottie.loadAnimation({
      container: mount, renderer: 'svg', loop: true, autoplay: false,
      path: '/waterfall/' + filename,
    })
    player = animation
    animation.addEventListener('DOMLoaded', () => {
      if (player !== animation) return
      fallback.hidden = true
      mount.hidden = false
      pauseButton.hidden = false
      sync()
    })
  }

  pauseButton.addEventListener('click', () => {
    wantsPlayback = !wantsPlayback
    pauseButton.textContent = wantsPlayback ? 'Pause animation' : 'Play animation'
    sync()
  })
  motion.addEventListener('change', loadCascade)
  mobile.addEventListener('change', loadCascade)
  loadCascade()
</script>
```

The official dotLottie player substituted the live text styling during tests. The delivery includes the visually verified Lottie JSON for lottie-web and the standalone SVG player. If a target CMS requires dotLottie, obtain approval for a font strategy and revalidate there first.

## Develop and regenerate

```sh
npm ci
npm run dev
npm run build
```

Open [the homepage](http://localhost:5173/) and [the artwork studio](http://localhost:5173/studio). The homepage starts the approved loop automatically when the system allows motion. Under reduced motion it displays the resting composition and offers **Play animation**. The same button pauses and resumes the loop. A click to allow motion applies to the current page and resets on reload. For demos, [open the homepage with `?motion=on`](http://localhost:5173/?motion=on). The URL allows the illustration to play independently of the system setting, and the pause button remains active. Neither option changes the browser or operating system settings.

The studio starts paused and offers keyboard-accessible timeline scrubbing, play and pause, replay, six speeds, desktop/tablet/mobile layouts, three backgrounds, a component selector, fullscreen, and static downloads. Its **Animation playback preference** defaults to **Respect system preference** and can be set to **Allow animation in studio**. Selection changes whether playback is allowed. Press **Play animation** to start. The preference applies to the current studio page, and manual frame inspection remains available in both modes.

With the application running locally and Chrome installed, update exports and review captures with `npm run check:visual -- --export`. Use `npm run export:static` for SVGs and PNGs alone. The scripts use `RENKIM_PREVIEW_URL` when Vite runs at a different URL. To recreate the source-video contact sheets during development, run `node scripts/inspect-references.mjs`.

For a static site, copy the two SVG masters to the site’s asset directory. Use the desktop as the default `img`, with the mobile version as a `picture` source at 560 px and below. Supply concise alt text for the workflow and place the supplied brand lockup alongside it in HTML. The PNGs support presentation tools that require a raster image. Use the SVG when supported to keep labels and edges sharp.

Run `npm run check:motion` with Chrome and the dev server available to verify route exclusivity, nonmonotonic scrubbing, the loop seam, keyboard controls and reduced motion. Run `npm run render:motion-preview` to capture and encode the 1920 × 1080 review MP4. The script resolves FFmpeg from `PATH` or the executable path in `RENKIM_FFMPEG` and requires the libx264 encoder.

For exact-time integration, open [the motion render route](http://localhost:5173/?view=motion), or add `&size=mobile` for the mobile scene. Wait for `window.renkimMotion`, then call `window.renkimMotion.seek(milliseconds)`. The route has no autonomous clock and accepts any finite timestamp in the loop range, including the final pose at 10,000 ms.

Use Node 24 for the full delivery pipeline. Keep Vite running while launching the commands in [the export strategy](export-strategy.md). The recorded browser checks used Google Chrome through Playwright. Static SVGs retain live text, which relies on the target operating system or editor’s installed fonts.
