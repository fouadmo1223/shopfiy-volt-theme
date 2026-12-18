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
- Add a few products and a collection in the store admin, then pick the collection in **Customize > Featured products**.
- Dev stores are password protected. The store password is under **Online Store > Preferences**.
- Settings you change in the theme editor are saved in `templates/*.json` and `config/settings_data.json`. Run `theme pull` to bring them back into this folder.
