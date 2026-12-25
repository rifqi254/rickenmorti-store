# RickenMorti Store

A clean, responsive storefront for outdoor gear — footwear, packs, apparel,
tents, and trail essentials. Built with plain HTML, CSS, and JavaScript:
no build step, no framework, just open it and it runs.

## Pages

| Page | What it does |
| --- | --- |
| `index.html` | Hero, category tiles, new arrivals, customer favourites, perks, sale banner, newsletter |
| `shop.html` | Full catalogue with category filters, live search, and price/name sorting |
| `about.html` | Store story, values, and community |
| `contact.html` | Contact details and a message form with inline confirmation |
| `cart.html` | Cart with quantity controls, free-shipping progress, order summary, and checkout |

## Features

- **Working cart** — add items from any page; the cart persists in
  `localStorage` (key: `cart`) and the header badge updates everywhere.
- **Free-shipping meter** — shipping is free over $75, otherwise $6.99,
  with a progress bar in the order summary.
- **Shop tools** — filter by category, search by name, sort by price or name.
- **Wishlist hearts**, toast notifications, scroll-reveal animations
  (respecting `prefers-reduced-motion`), and a mobile navigation menu.
- **Accessible** — semantic landmarks, labels, focus rings, and alt text.
- **One design system** — every page shares `styles.css` (off-white and pale mint topographic waves, huge black
  uppercase type, olive apparel photography, sparse red accents; Archivo throughout).

## Project structure

```
.
├── index.html          # Home
├── shop.html           # Catalogue
├── about.html          # About
├── contact.html        # Contact
├── cart.html           # Cart & checkout
├── styles.css          # Design system for all pages
├── script.js           # Cart, filters, forms, navigation
└── assets/
    ├── model.svg       # Hero model cut-out (olive shell, beanie, goggles)
    ├── contour.svg     # Topographic wave background
    ├── hero-person.svg # Red-lit campaign photo (previous theme)
    ├── hero.svg        # Red-lit mountain ridge artwork
    └── favicon.svg
```

## Run it locally

Any static server works, for example:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Or simply open `index.html` in a browser.

## Deploy

This is a static site, so it deploys anywhere: GitHub Pages
(Settings → Pages → deploy from `main`), Netlify, Vercel, or any web host.

---

Built by [Rifqi Maulana](https://github.com/rifqi254).
