# Abhi Tile and Blocks

Modern static storefront and interactive visualizer for **Abhi Tile and Blocks** — designer interlocking paver blocks (`₹25 – ₹30 / pc`), Village Pipra, Asarganj area (`813201`), Bihar.

- **WhatsApp / Phone:** `+91 92046 21153`
- **Core Stack:** Pure HTML5, CSS3, Vanilla JavaScript, Leaflet (ArcGIS Dark Gray Canvas) — zero build step required.

## Included Features
- **Interactive Before → After Transformation Slider** (muddy lane to paved design)
- **Popular 6 Paver Block Designs** (`I-Shape`, `Zig-Zag`, `Cosmic`, `Hexagon`, `3D Hex Cube`, `Grass Paver`) with CSS 3D photo-tilt studio & auto-laying floor view (`laying3d.js`)
- **Area & Cost Calculator** with live bulk discount nudge (`1,000+ pcs`)
- **Urgency Conversion Layer** (5:00 PM same-day dispatch countdown, 15-day rate lock banner, `Most Booked` / `Fast Dispatch` badges, 10-minute priority trolley slot hold timer)
- **Deliver Now Drawer, Demo Auth & Live Order Tracking Modal** (Leaflet interactive dark map + 4-stage timeline + owner/driver simulator)
- **Scroll-Pinned Assembly Scene** (`motion.js` / `motion.css`)
- **Responsive Desktop & Mobile Dock UI**

> **Note:** Auth OTP (`123456`), Google/Apple sign-in buttons, order records, and live tractor-trolley GPS movement currently run in **local demo mode** (`localStorage` + sample route). Connect Firebase or Supabase later for live multi-user persistence.

## Project Structure
```text
.
├── index.html          # Main storefront & modals
├── styles.css          # Theme, layout, tracker timeline & responsive rules
├── motion.css          # Scroll-pinned assembly styling
├── app.js              # Paver catalog, calculator, urgency timers & UI logic
├── laying3d.js         # Pure CSS 3D block studio & auto-laying floor
├── marketplace.js      # Demo auth, checkout drawer & Leaflet live tracker
├── motion.js           # Scroll-driven canvas assembly & counters
├── favicon.svg         # Hex cube brand favicon
├── robots.txt          # Search engine crawl rules
├── vercel.json         # Clean URLs, security & cache headers for Vercel
├── .gitignore          # Standard exclusions (.vercel, .env, archives, OS junk)
└── assets/
    ├── images/         # Compressed progressive JPG product & design photos
    └── lib/            # Local Leaflet JS & CSS
```

## Run Locally
```bash
python -m http.server 8787
```
Then open `http://localhost:8787/`.

## Deploy to Vercel (Recommended)
1. Go to [vercel.com/new](https://vercel.com/new) and import `rs5181440-cloud/paver-block-website`.
2. Keep the zero-build defaults:
   - **Framework Preset:** `Other`
   - **Root Directory:** `./`
   - **Build Command:** *(leave empty)*
   - **Output Directory:** *(leave empty or `.`)*
3. Click **Deploy** — every `git push` to `main` automatically deploys a live preview & production build.

Or via Vercel CLI:
```bash
npx vercel --prod
```

## Other Supported Hosts
All asset paths are clean relative paths, so this repository also deploys with zero edits to **GitHub Pages**, **Cloudflare Pages**, **Netlify**, or **InfinityFree** (`htdocs/`).
