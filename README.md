# Sweet Bakes 🎂: bakery e-commerce website

A full stack bakery website with a **live 3D cake designer**, built with HTML, CSS, JavaScript and Three.js on the front end and **Python + Django** on the back end.

| Part | Folder | Built with |
|---|---|---|
| Website | [`sweet-bakes/`](sweet-bakes) | HTML, CSS, JavaScript, Three.js (WebGL) |
| Backend + admin dashboard | [`sweet-bakes-backend/`](sweet-bakes-backend) | Python, Django, SQLite, REST-style JSON API |

## Features
- Interactive **3D cake** on the home page and a **custom cake designer** (shape, tiers, flavour, drip, toppings, message)
- Shop with category tabs, live search, sorting and price filter
- Cart, quick view, checkout with form validation, delivery slots and coupon codes
- Django **admin dashboard** to add, edit, hide and delete products with photo upload
- `/api/products/` JSON endpoint that the website reads with `fetch()` (falls back to a built-in list if the server is off)
- Automated tests (`manage.py test`)

## Run it locally
```powershell
cd sweet-bakes-backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\python manage.py migrate
.\.venv\Scripts\python manage.py seed_products
.\.venv\Scripts\python manage.py createsuperuser
.\.venv\Scripts\python manage.py runserver
```
Open http://localhost:8000 for the shop and http://localhost:8000/dashboard/ for the admin dashboard.

The website also works on its own: open `sweet-bakes/index.html` in a browser.

## Roadmap
- `Order` model and API so checkout saves real orders
- Django accounts in place of the demo login
- Online deployment

Designed and built by **Yarrampati Priya Sandhya**, with AI-assisted development (prompting and AI coding tools).
