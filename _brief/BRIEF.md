# DESIGN 2 — Premium Minimal
### Imperial Environmental Services Inc · 5-page polished demo

You are one of two parallel designers. The other chat builds an **Industrial / Technical** version
(dark, heavy, hi-vis accent) in a separate folder. The client will compare the two, so yours must be
unmistakably **Premium Minimal**, finished to a level that makes the owner's jaw drop.

Read first: `_brief/CONTENT.md` (all copy, pages, regulatory links), then look at every image in
`_brief/refs/` (`style-reference-premium-minimal.webp` is the look we're after, the rest are content refs).

---

## The direction

> Large, elegant typography, generous whitespace, restrained colors and sharp imagery. The company
> looks polished and established. Best for a professional, dependable impression.

**Concept handle: "Clean air, made quiet."** For an environmental remediation company, whitespace
*is* the message: the site itself feels like a room after the job is done. Calm, bright, exact,
expensive. Confidence through restraint. Editorial and architectural, never sterile or corporate-template.

### Color: my call on the brand colors
The card's teal + green are muddy on screen, so keep them out of the general UI.
- Ground: warm bone / paper (≈ `#F5F3EE`), white cards (≈ `#FBFAF7`), hairlines (≈ `#E2DED5`).
- Ink: green-black (≈ `#121614`), secondary stone (≈ `#6E736E`).
- **One deep accent: "spruce"**, the logo teal deepened and desaturated (≈ `#1F3A36`, tune it). Use it
  for primary buttons, small details and one or two full-bleed dark sections (CTA band, footer) for rhythm.
- **Leaf green lives only inside the logo mark** (the droplet). Nowhere else.
- The logo mark renders full color (teal blades + leaf droplet) on light grounds; bone blades + leaf
  droplet on spruce.
- Optional dark mode is a nice touch (the reference has a toggle) but not required. Polish beats features.

### Type
Large, elegant, tight. Suggestions (your call): a refined grotesk for display (**Inter Tight** /
**Geist** / **Manrope** at 500–600 with negative tracking), optionally paired with a serif italic for one
or two accent words (**Instrument Serif** / **Fraunces** italic), e.g. "Clean air, *made quiet*."
Body: **Inter** or the same grotesk. Big type, small labels, lots of air.

### Layout language
Wide margins, an asymmetric editorial grid, rounded-but-crisp media (the reference uses ~16–24px
radii), thin rules, numbered sections in small type, generous vertical rhythm (120–200px between
sections on desktop). Photography bright, natural light, clean surfaces; let images be large and sharp.

---

## Motion: choreograph it, don't sprinkle it

Clean, not overbearing, but with genuine wow. Premium motion is **slow, smooth, inevitable**.
**No blanket fade-up on every block.** Each page gets **one signature moment** plus at most 1–2 set
pieces; everything else is still.

Ideas built for this business. Take, combine or beat them:

1. **Home hero, "the air clears."** The headline arrives in line-masked reveals; the hero photo
   starts *hazed*: soft blur, fine floating dust motes (subtle canvas), a slight warm haze. As the
   page settles or the user scrolls, the haze lifts and the image comes into crisp focus. Remediation
   as a feeling, not a diagram.
2. **Hero image expands.** A framed image that grows to full-bleed as you scroll (clip-path/scale
   scrubbed), with a caption that stays pinned.
3. **Services index.** Big typographic list rows (01 Asbestos … 07 Demolition). On desktop, hovering
   a row reveals a floating image preview that follows the cursor with eased lag; rows shift slightly;
   arrows slide in. On touch, rows expand inline.
4. **Process as stacked sticky cards.** Assess → Plan → Contain → Remove → Clear → Document; each card
   scales/dims slightly as the next slides over it.
5. **Power washing before/after.** An elegant comparison slider with a thin handle (mouse + touch +
   keyboard). You can fake "before" from one photo with filters plus a grime texture.
6. **Smooth scroll** (Lenis) with a gentle image parallax inside rounded frames.
7. **Micro:** magnetic buttons, underline-draw links, count-ups that ease out, a custom cursor that
   becomes "View" over images (desktop only, subtle).
8. **Page transitions between tabs:** a soft spruce panel that slides up with the logo mark drawing in,
   then lifts to reveal the next page. The intro plays once per visit (sessionStorage), never on every click.

Craft rules: animate transform/opacity/clip-path/filter only; long soft eases (e.g.
`cubic-bezier(.22,1,.36,1)`, GSAP `expo.out`), big moves 1.0–1.6s, UI 0.25–0.4s; nothing bouncy;
full `prefers-reduced-motion` support; content must be visible if JS fails.

---

## Page notes

- **Home:** hero with signature moment, short positioning statement in very large type, services
  index, trust row (stats **[PH]** + "Licensed · Insured · Certified"), process, before/after teaser,
  one featured sample testimonial **[PH]** as a large pull quote, spruce CTA band, footer.
- **Services:** all 7 services in depth from CONTENT.md, grouped; editorial layout alternating large
  images and text, what's included, typical applications; process; FAQ accordion (3–5 sensible Qs).
  Deep-linkable anchors (`services.html#mold`).
- **Regulatory Resources:** same content and links as the damarenv page, presented like a refined
  reference library: generous two-column layout (category → jurisdiction → links), live search +
  Asbestos/Lead filter, subtle `PDF` tags and arrow-out icons, beautiful hover states.
- **About:** the flyer's structure reimagined as an **editorial magazine profile**: large portrait,
  elegant title ("Meet the owner"), About / Credentials / Off the clock / Motto as a calm grid, with
  the motto as a big serif-italic pull quote.
- **Contact:** a calm, generous form (floating labels, service chips, property type, timeline), fake
  submit with a graceful success state. Phone, email, hours, service area, emergency note, and a
  stylized/abstract map or a photo instead of a Google embed.

---

## Technical requirements (non-negotiable)

- **Folder:** you work only in `Z:\cs lock\Imperial website 2\`. Never touch `Imperial website`
  (without the 2). Don't delete `_brief/`.
- **Plain HTML / CSS / JS, opens by double-clicking `index.html`** (file://). So: classic `<script>`
  tags (no ES modules), no `fetch()` of local files, no build step, data inline in JS.
- Suggested structure: `index.html`, `services.html`, `regulatory-resources.html`, `about.html`,
  `contact.html`, `assets/css/`, `assets/js/`, `assets/img/`, `assets/vendor/`, `assets/brand/`.
- Libraries are fine, pinned and **vendored locally** in `assets/vendor/` so it works offline:
  GSAP 3.13+ (ScrollTrigger, SplitText etc. are free now), Lenis for smooth scroll. Google Fonts via
  `<link>` is fine.
- **Images:** source generic, free-licensed photos (Unsplash / Pexels). **Download them** into
  `assets/img/`, resize to ≤ 2400px wide, compress (~80% jpg/webp). **Open every image and look at
  it** to confirm it shows what you think (wrong-subject stock is the #1 way mockups look cheap). No
  visible third-party brand logos. Favor bright, clean, architectural shots: clean modern interiors,
  sunlit rooms, crews in clean white Tyvek, containment, HEPA equipment, pressure-washed concrete /
  facades, tidy demolition / strip-out, professional portrait. Keep `assets/img/CREDITS.md` with source URLs.
- Responsive from 360px to 2560px; real mobile nav; touch-friendly slider.
- Accessibility: semantic landmarks, focus states, alt text, contrast ≥ 4.5:1 for body text.
- No console errors. Test every page in the browser pane at desktop (1440) and mobile (390) widths
  and screenshot-review your own work. Fix what looks off before calling it done.
- Write `PLACEHOLDERS.md` (every placeholder to replace) and a short `README.md` (how to open, what's
  where, libraries + versions).

**Logo:** the orchestrator is building the mark as SVG into `_brief/brand/`. Start with a temporary
text wordmark; you'll get a message when it's ready. Then copy it into `assets/brand/` and set the
wordmark beside it in your display face.

**Done =** all 5 pages built, polished, consistent, responsive, animated per above, self-reviewed in
the browser. Then reply with a short summary: the signature moment on each page, libraries used,
anything you'd still improve.
