# Imperial Environmental Services · Design 2, "Premium Minimal"

Six-page demo site. Concept: **"Clean air, made quiet."** Calm, bright, editorial, with one spruce accent and the
leaf green kept inside the logo mark.

## How to open
Double-click `index.html`. Everything runs from `file://`: no server, no build step, no install.
Fonts load from Google Fonts, so the type looks right when you're online and falls back to system fonts offline.

## Deploy (Cloudflare Pages)
The project folder is ~850 MB because it holds raw photos and the brief. The live site needs only ~5 MB, so
upload the `dist/` folder, never the whole project.

1. Build: double-click `build.cmd` (or run `node build.mjs`). It recreates `dist/` with only the files the six
   pages reference (HTML, CSS, JS, vendor libraries, the logo and the images in use) and lists what it copied.
   It warns if a page points at a file that does not exist.
2. Upload: Cloudflare dashboard, **Workers & Pages**, then **Create**, **Pages**, **Upload assets**. Drag in the
   `dist` folder. For later updates, open the project and choose **Create deployment**.
   Or from a terminal: `npx wrangler pages deploy dist --project-name <your-project>`.

Edit the files in the project, not in `dist/`. `dist/` is wiped and rebuilt every time, so rebuild before each upload.

Before the first real launch, set `SITE_URL` at the top of `build.mjs` to the live address (for example
`https://www.example.com`). The build then adds a canonical link and `og:url` to every page in `dist/` and turns
the sharing image into a full address, which link previews need. While it is empty the build prints a reminder.

## Pages
| File | Signature moment |
|---|---|
| `index.html` | **The air clears.** The warm hero photo starts in a heavy haze, with dust motes caught in a shaft of sunlight (canvas). Once the photo is fully in view it clears over about 2.4s, the motes lift up and out, and the caption flips from "Air clearance · testing…" to "passed" with a check that draws in. Also: services index with a floating preview that follows the cursor, process as stacked sticky cards, before/after slider. |
| `services.html` | **The frame opens up.** A framed photo grows to full-bleed as you scroll, with a pinned caption. Plus a contents bar that stays under the header, with one pill that slides to the service you are reading (the bar scrolls sideways on phones), alternating full-width service blocks, a six-step process and an FAQ accordion. Deep links work: `services.html#asbestos`, `#lead`, `#mold`, `#abatement`, `#remediation`, `#power-washing`, `#demolition`, `#process`, `#faq`. Power washing is a short block here that links to its own page. |
| `power-washing.html` | **The wash pass.** The hero job photo starts under a dull film and one diagonal pass clears it, left to right. Then the surfaces we clean, three method blocks with real job photos (pressure washing, soft washing, occupied sites; each photo opens in the lightbox), the before/after slider, a six-step process and its own FAQ. Its buttons say "Request a Quote" and open `contact.html?service=power-washing`, which ticks Power Washing on the form. |
| `regulatory-resources.html` | **A reference library.** The index assembles row by row, then live search (matches at word starts, knows agency acronyms like EPA, DOL, OSHA) and Asbestos / Lead / Mold / Agencies filters with live counts and match highlighting. Each category is one flat list, and every row names its jurisdiction. Every link opens in a new tab with `rel="noopener"`. |
| `about.html` | **The portrait unveils.** A clip-path reveal of the portrait, then the motto reads itself word by word as you scroll. Magazine-profile grid: About, Credentials, Off the clock, Motto. |
| `contact.html` | **A calm form.** Floating labels, chips for services, property type and timeline, inline validation, sends through Formspree (see PLACEHOLDERS.md), then a success state where the mark draws itself in. A real map of the service area (US Census county data, drawn as inline SVG) shades in borough by borough, and hovering an area chip highlights it on the map. A marker at the top edge points to the office in Brewster, which is just north of the area drawn. Until the Formspree form ID is set, the form runs in demo mode and sends nothing. |

Shared across pages: smooth scroll, header that tucks away on scroll down, magnetic buttons, drawn underlines, a "View" cursor over
images (desktop only), gentle parallax inside rounded frames, count-ups in the trust row, full-screen mobile menu.
Once the menu button takes over (1060px and narrower) a tap-to-call button sits beside it: icon and number on
tablets, icon only on phones. Each page also carries sharing tags (title, description, image) for link previews.
On the five pages that end with the call-to-action card, the footer leaves out its big phone row and button
(they would repeat the card) and lists the number under Contact instead. The contact page keeps the big row.
This is done in CSS with `:has()`, so the footer markup stays the same on every page.

## What's where
```
index.html, services.html, power-washing.html, regulatory-resources.html, about.html, contact.html
assets/css/style.css     all styles (tokens at the top)
assets/js/main.js        all behaviour; each feature only runs if its markup is on the page
assets/vendor/           GSAP, ScrollTrigger, SplitText, Lenis (vendored, works offline)
assets/brand/            Imperial mark SVGs (from _brief/brand)
assets/img/              photos, thumbs/ (900px copies), CREDITS.md
assets/img/originals/    untouched copies of the photos that were re-graded or cropped (not uploaded)
PLACEHOLDERS.md          everything that needs real content before launch
```
Header, footer and the mark's SVG sprite are repeated in each HTML file (there is no build step). If you change
one, change all six. When you add a page, also add it to the `PAGES` list in `build.mjs`, or it is left out of `dist/`.

## Libraries
- GSAP **3.13.0** with ScrollTrigger and SplitText (free since 3.13)
- Lenis **1.3.4** (smooth scroll)
- Google Fonts: Inter Tight (display), Inter (body), Instrument Serif italic (accent words)

## Accessibility and fallbacks
- `prefers-reduced-motion`: no smooth scroll, no haze, no scroll-driven effects. Everything is
  simply there.
- No JavaScript: all content is visible. The FAQ is open.
- Semantic landmarks, a skip link, visible focus rings, alt text on content images, keyboard-operable slider
  (arrow keys, Home/End, PageUp/PageDown), and body text at 4.5:1 contrast or better.
- Tested at 360, 390, 768, 1024, 1440 and 2560px wide with no horizontal scroll and no console errors.

## Colors
Bone `#F5F3EE` · Paper `#FBFAF7` · Hairline `#E2DED5` · Ink `#121614` · Stone `#62675F` · Spruce `#1F3A36`
(deep `#172C29`). Logo only: teal `#2B6A6F`, leaf `#6FAE45`.
