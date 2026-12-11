# Sweet Bakes: Django backend 🎂

The Python backend for the Sweet Bakes website (`../sweet-bakes`).
It stores products in a database, sends them to the website, and has an **admin dashboard**
to add, edit, hide and delete products.

## Start it (every time)
Open a terminal in this folder (`sweet-bakes-backend`) and run:

```powershell
.\.venv\Scripts\python.exe manage.py runserver
```

Then open:
| Address | What |
|---|---|
| http://localhost:8000/ | the website (products now come from the database) |
| http://localhost:8000/dashboard/ | **your admin dashboard** |
| http://localhost:8000/admin/ | Django's built-in admin |
| http://localhost:8000/api/products/ | the raw product data (JSON) |

Stop the server with **Ctrl + C**.

## Logging in
A test admin was created for you: see `DEV_ADMIN_LOGIN.txt` (only on your computer).
To make your own admin account instead:
```powershell
.\.venv\Scripts\python.exe manage.py createsuperuser
```

## Project map
```
sweet-bakes-backend/
├── manage.py                 run commands (runserver, migrate, test…)
├── config/
│   ├── settings.py           project settings (apps, database, media folder)
│   └── urls.py               which URL goes to which view
├── shop/                     our app
│   ├── models.py             database tables: Category, Product
│   ├── views.py              website + /api/products/
│   ├── dashboard.py          dashboard pages (list, add, edit, delete, hide)
│   ├── forms.py              the product form + its validation
│   ├── urls.py               dashboard URLs
│   ├── admin.py              Django admin setup
│   ├── tests.py              automatic tests
│   ├── templates/dashboard/  dashboard HTML
│   ├── static/dashboard/     dashboard CSS
│   └── management/commands/seed_products.py   loads the starting products
├── media/products/           uploaded product photos
└── db.sqlite3                the database (one file)
```

## How the website gets products
1. `sweet-bakes/js/products.js` calls `fetch('/api/products/')`
2. Django (`shop/views.py → products_api`) reads the `Product` table and returns JSON
3. The pages draw the product cards from that data

If the backend isn't running (e.g. you double-click `index.html`), the website uses the
built-in product list instead, so it always works.

## Useful commands
```powershell
.\.venv\Scripts\python.exe manage.py test                    # run the automatic tests
.\.venv\Scripts\python.exe manage.py makemigrations          # after changing models.py
.\.venv\Scripts\python.exe manage.py migrate                 # apply database changes
.\.venv\Scripts\python.exe manage.py seed_products --reset   # reset to the 13 starting products
```

## Next steps
- `Order` model + API: save real orders from checkout and show them in the dashboard
- Replace the demo login on the website with Django accounts
- Deploy online (e.g. PythonAnywhere or Render)
