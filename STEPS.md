# My Dev Theme: steps and commands

Store: https://test-a3bxhrau.myshopify.com (Shopify Partner dev store)
Theme folder: `F:\shopfiy\my-dev-theme`

## What was done

1. **Checked the tools** (all were already installed):
   ```powershell
   node -v        # v24.11.1
   npm -v         # 11.6.2
   git --version  # 2.52.0
   shopify version
   ```
   If Shopify CLI is missing: `npm install -g @shopify/cli@latest`

2. **Created the theme folder** from Shopify's official Skeleton theme:
   ```powershell
   cd F:\shopfiy
   shopify theme init my-dev-theme
   ```

3. **Added custom sections** (all editable in the theme editor):
   - `sections/hero-banner.liquid`: heading, text, button, background image and colors
   - `sections/featured-products.liquid`: grid of products from a collection you choose (shows placeholders until you pick one)
   - `templates/index.json`: homepage now shows Hero banner, then Featured products, then Hello World

4. **Checked the code** with the Liquid linter (result: 41 files, no problems):
   ```powershell
   cd F:\shopfiy\my-dev-theme
   shopify theme check
   ```

5. **Started live development on the dev store**:
   ```powershell
   shopify theme dev --store test-a3bxhrau.myshopify.com
   ```
   The first time, a browser opens so you can log in to Shopify with your Partner account.
   After login it prints:
   - a local preview at `http://127.0.0.1:9292`. Edits to files reload the page right away.
   - a link to the theme editor and a shareable preview link

## Everyday commands

| Task | Command |
|---|---|
| Live preview while coding | `shopify theme dev --store test-a3bxhrau.myshopify.com` |
| Lint the theme | `shopify theme check` |
| Upload as a new unpublished theme | `shopify theme push --unpublished --store test-a3bxhrau.myshopify.com` |
| Update an existing theme | `shopify theme push --store test-a3bxhrau.myshopify.com` (choose the theme) |
| Make it the live theme | `shopify theme publish --store test-a3bxhrau.myshopify.com` |
| Download editor changes | `shopify theme pull --store test-a3bxhrau.myshopify.com` |
| List themes on the store | `shopify theme list --store test-a3bxhrau.myshopify.com` |
| Log out | `shopify auth logout` |

## Tips
- Add a few products and collections in the store admin, then pick them in the theme editor sections (Trending now, Collection tabs, Spotlight and so on).
- Dev stores are password protected. The store password is under **Online Store > Preferences**.
- Settings you change in the theme editor are saved in `templates/*.json` and `config/settings_data.json`. Run `theme pull` to bring them back into this folder.

## Volt build workflow (Tailwind + Motion + Swiper)

Source files live in `src/` and are built into `assets/`:

| Task | Command |
|---|---|
| Install packages (once) | `npm install` |
| Build CSS and JS once | `npm run build` |
| Watch CSS/JS and run the live preview together | `npm run dev` |
| Lint the theme | `npm run check` |
| Upload as a new unpublished theme | `npm run push` |

- `src/css/app.css` → `assets/theme.css` (Tailwind v4)
- `src/js/theme.js` → `assets/theme.js` (esbuild bundles Motion and Swiper)

## Pages in the theme

| Page | Template | Main section |
|---|---|---|
| Home (20 sections) | `templates/index.json` | hero, trust-bar, … newsletter |
| Product | `templates/product.json` | `product`, `product-recommendations`, `recently-viewed` |
| Collection with filters | `templates/collection.json` | `collection` + `snippets/facets.liquid` |
| All collections | `templates/list-collections.json` | `collections` |
| Search + predictive search | `templates/search.json` | `search`, `predictive-search` |
| Cart page and cart drawer | `templates/cart.json` | `cart`, `cart-drawer` |
| Blog / article | `templates/blog.json`, `article.json` | `blog`, `article` |
| Contact / About | `page.contact.json`, `page.about.json` | assign them to pages in the admin |
| Accounts | `templates/customers/*.json` | `main-login`, `main-account`, … |
| 404, password, gift card | `404.json`, `password.json`, `gift_card.liquid` | |

Notes:
- Filters come from the free **Shopify Search & Discovery** app. Install it and choose which filters to show.
- Checkout is hosted by Shopify. Style it in **Settings > Checkout** (logo, colors, fonts).
- Languages: `locales/en.default.json` and `locales/ar.json`. To add a language, copy `en.default.json` to `fr.json` (for example), translate it, then turn the language on in **Settings > Languages**. Arabic, Hebrew, Persian and Urdu switch the page to right-to-left automatically.
- If `shopify theme dev` shows an "Upload Errors" page for files with odd names (like `sedXXXX`), stop it with Ctrl+C and start it again.

## Homepage motion redesign

Libraries: Motion (scroll-linked animation) + Lenis (smooth scrolling, `npm install lenis`). The code is in `src/js/motion-fx.js`.
Every effect is switched on by an attribute, so any section can use it:

| Attribute | Effect |
| --- | --- |
| `data-split` | Heading words slide up out of a mask |
| `data-scrub` | Words light up one by one while scrolling (Statement section) |
| `data-parallax="0.1"` | Image drifts slower than the page (`data-parallax-unit="px"` for pixels) |
| `data-clip` | Image opens from a smaller rounded frame |
| `data-sheet` | Block grows from 90% to full size as it scrolls in |
| `data-stack` + `data-stack-card` | Sticky stacking cards (Collection stack section) |
| `data-hscroll` | Page pins and products scroll sideways (desktop only; phones swipe) |
| `data-expand` | Video card grows to full screen (Expanding video section) |
| `data-marquee` | Ticker speeds up and turns with scroll direction |
| `data-magnetic` | Button follows the pointer |

All effects turn off for people who ask for reduced motion, and in the theme editor smooth scrolling stays off.
Arabic (RTL): the rail scrolls the other way, and slide directions flip.
