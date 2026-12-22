# Vendored libraries

Downloaded locally (no CDN dependency at runtime) on 2026-12-22.

| Library | Version | Files | Source | License |
|---|---|---|---|---|
| GSAP | 3.15.0 | `gsap.min.js` | https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js (official npm package via jsDelivr; project: https://gsap.com) | GSAP standard license — see header in the file and https://gsap.com/standard-license |
| GSAP ScrollTrigger | 3.15.0 | `ScrollTrigger.min.js` | https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/ScrollTrigger.min.js | Same as GSAP |
| Lucide icons (selected SVGs only) | 1.95.0 | `lucide/*.svg` | https://cdn.jsdelivr.net/npm/lucide-static@1.95.0/icons/ (project: https://lucide.dev, https://github.com/lucide-icons/lucide) | ISC — see `lucide/LICENSE` |

Notes:
- Only the Lucide icons actually used are vendored (10 small SVGs, ~5 KB total)
  instead of the full Lucide UMD bundle (~517 KB).
- GSAP + ScrollTrigger together are ~116 KB minified, loaded with `defer`.
- `../premium.js` degrades gracefully: content is visible without JS,
  without GSAP, and with `prefers-reduced-motion: reduce`.
