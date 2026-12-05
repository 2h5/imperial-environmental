# Imperial mark — SVG

Clean vector redraw of the business-card mark (green droplet held by two pairs of teal blades).
viewBox `0 0 691 1046` (portrait, ~0.66:1). The wordmark is NOT included: set "IMPERIAL" /
"Imperial Environmental" beside it in your own display face.

| File | Use |
|---|---|
| `imperial-mark-color.svg` | Brand colors (teal `#2B6A6F` blades, leaf `#6FAE45` drop), for light grounds |
| `imperial-mark-white-leaf.svg` | White blades + leaf drop, for dark grounds |
| `imperial-mark-white.svg` | All white |
| `imperial-mark-ink.svg` | All ink `#121614` |
| `imperial-mark-inline.svg` | Paste inline: blades use `currentColor`, drop uses `var(--im-drop)` (falls back to leaf) |

Every shape is its own path, so you can animate them:
`.im-blade--outer-l`, `.im-blade--inner-l`, `.im-blade--inner-r`, `.im-blade--outer-r`, `.im-drop`.
Ideas: blades rise/scale in from the bottom, pairs mirrored and staggered outer→inner, then the
droplet drops in last. Or reveal blades with a clip-path wipe from below.

Copy what you use into your own `assets/brand/` so your folder stays self-contained.
