# Sweet Bakes 🎂

A bakery website built from my first HTML/CSS pages (`myweb.html` … `myweb6.html`).

## How to open it
- **Easiest:** double-click `index.html`. (You need internet for the fonts, icons and the 3D cake library.)
- **Better (like a real server):** in this folder, run `python -m http.server 5500`, then open http://localhost:5500

## Pages
| Page | What it does | Replaced my old page |
|---|---|---|
| `index.html` | Home: live 3D cake, categories, bestsellers, 3D carousel, flip cards, reviews | `myweb.html` |
| `shop.html` | All products with category tabs, search, sort, price filter | `myweb2–5.html` |
| `custom-cake.html` | Design a cake in 3D (shape, tiers, flavour, drip, toppings, message) | new |
| `checkout.html` | Delivery form with validation, time slots, coupons, order confirmation | new |
| `login.html` | Login / signup on a 3D flip card | `myweb6.html` |

## Files
- `css/style.css`: all the styles (colours are variables at the top, so change them in one place)
- `js/products.js`: the product list (add new cakes here)
- `js/app.js`: shared navbar, footer, cart, quick view, animations
- `js/cake3d.js`: the 3D cake (Three.js / WebGL)
- `js/home.js`, `shop.js`, `custom.js`, `checkout.js`, `login.js`: one per page

## Try these
- Coupon codes: `SWEET10` (10% off), `BIRTHDAY15` (15% off)
- Press `/` on any page to search
- Drag the 3D cake and the carousel

## Python backend
Products now come from the **Django backend** in `../sweet-bakes-backend` (see its README).
Run it and open http://localhost:8000. Manage products at http://localhost:8000/dashboard/

Still to do:
1. ✅ `Product` model + dashboard (done)
2. Django auth → replaces the demo login
3. `Order` model + an API → checkout sends the order with `fetch()`
