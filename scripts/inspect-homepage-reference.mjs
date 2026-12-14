import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const output = 'deliverables/homepage-review'
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const reference = 'https://renkim.com/'
  for (const [name, viewport] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
    const page = await browser.newPage({ viewport })
    await page.goto(reference, { waitUntil: 'domcontentloaded' })
    await page.getByRole('heading', { name: 'Quality Print and Mail, Text, and Email Solutions' }).waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: `${output}/reference-${name}.png` })
    const data = await page.evaluate(() => {
      const text = element => element.textContent.trim().replace(/\s+/g, ' ')
      const relevant = /^(What We Do|Who We Are|Who We Help|Resources|Contact|Schedule A Call|Contact us|Services|Close)$/i
      const properties = ['display', 'position', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing',
        'color', 'backgroundColor', 'backgroundImage', 'borderTopWidth', 'borderTopColor', 'borderRadius',
        'padding', 'gap', 'margin', 'textTransform', 'transition', 'height', 'maxWidth', 'justifyContent']
      const inspect = (element) => {
        const style = getComputedStyle(element)
        const { x, y, width, height } = element.getBoundingClientRect()
        return { text: text(element).slice(0, 110), tag: element.tagName, class: element.className, href: element.href,
          src: element.currentSrc, rect: { x, y, width, height }, styles: Object.fromEntries(properties.map(name => [name, style[name]])) }
      }
      const heading = [...document.querySelectorAll('h1')].find(element => text(element).startsWith('Quality Print and Mail'))
      const masthead = document.querySelector('.breakdance-menu-link')?.closest('.bde-section')
      return {
        viewport: window.innerWidth,
        fonts: [...document.fonts].map(font => ({ family: font.family, status: font.status, weight: font.weight })),
        stylesheetUrls: [...document.styleSheets].map(sheet => sheet.href).filter(Boolean),
        hierarchy: [heading, heading?.parentElement, heading?.parentElement?.parentElement].filter(Boolean).map(inspect),
        header: masthead ? [masthead, ...masthead.querySelectorAll('img,nav,[aria-label]')].map(inspect) : [],
        actions: [...document.querySelectorAll('a,button')].filter(element => relevant.test(text(element))).slice(0, 45).map(inspect),
        paragraph: [...document.querySelectorAll('p,div')].filter(element => element.children.length === 0 && text(element) === '... by a 100% employee owned business').slice(0, 1).map(inspect),
        navigation: masthead ? [...masthead.querySelectorAll('a')].map(item => [text(item), item.href]) : [],
        mobileCandidates: [...document.querySelectorAll('button,[role="button"]')].filter(element => {
          const rect = element.getBoundingClientRect()
          return rect.top >= 0 && rect.top < 180 && rect.width > 0
        }).map(element => ({ ...inspect(element), title: element.title, label: element.getAttribute('aria-label'), html: element.outerHTML.slice(0, 350) })),
      }
    })
    if (name === 'desktop') {
      const contact = page.getByRole('link', { name: 'Contact us', exact: true }).filter({ visible: true }).first()
      const services = page.getByRole('link', { name: 'Services', exact: true }).filter({ visible: true }).first()
      data.interactions = {}
      for (const [label, item] of [['contact', contact], ['services', services]]) {
        data.interactions[label] = {}
        const paint = element => {
          const style = getComputedStyle(element)
          const before = getComputedStyle(element, '::before')
          const after = getComputedStyle(element, '::after')
          return { color: style.color, background: style.background, outline: style.outline, border: style.border,
            transition: style.transition, before: before.backgroundColor, after: after.backgroundColor, boxShadow: style.boxShadow }
        }
        await item.hover()
        await page.waitForTimeout(400)
        data.interactions[label].hover = await item.evaluate(paint)
        await page.mouse.move(5, 300)
        await page.keyboard.press('Tab')
        await item.focus()
        data.interactions[label].focus = await item.evaluate(paint)
      }
    } else {
      const menu = data.mobileCandidates.find(item => /menu|toggle|hamburger/i.test(item.html))
      if (menu) {
        await page.mouse.click(menu.rect.x + menu.rect.width / 2, menu.rect.y + menu.rect.height / 2)
        await page.waitForTimeout(400)
        await page.screenshot({ path: `${output}/reference-mobile-menu.png` })
      }
    }
    await writeFile(`${output}/reference-${name}-styles.json`, JSON.stringify(data, null, 2))
    await page.close()
  }
} finally {
  await browser.close()
}
