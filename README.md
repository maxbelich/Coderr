# Coderr Backend

REST API backend for **Coderr**, a freelance service marketplace built with Python, Django, and Django REST Framework for the [Coderr Frontend](https://github.com/Developer-Akademie-Backendkurs/project.Coderr). It provides token-based authentication for `customer` and `business` accounts, user profiles with media uploads, three-tier service offers with filtering and pagination, order management, customer reviews, and platform-wide statistics.

## Table of Contents

- [Quickstart](#quickstart)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [Tests](#tests)
- [License](#license)

## Quickstart

### Prerequisites

- Python 3.12+ and `pip`
- Tech stack: Django 6, Django REST Framework, `django-filter`, `django-cors-headers`, Pillow, SQLite

### Installation & First Run

1. **Clone the repository:**
   ```bash
   git clone git@github.com:maxbelich/Coderr.git
   cd Coderr
   ```

2. **Create and activate a virtual environment:**

   **macOS / Linux:**
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```

   **Windows (PowerShell):**
   ```powershell
   python -m venv .venv
   .venv\Scripts\Activate.ps1
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Create `.env` from the template:**

   **macOS / Linux:**
   ```bash
   cp .env.template .env
   ```
   Open `.env` and set `SECRET_KEY` to a secure random string.

5. **Apply database migrations:**
   ```bash
   python manage.py migrate
   ```

6. **Start the development server:**
   ```bash
   python manage.py runserver
   ```

7. **Verify the API is running:**

   **Terminal:**
   ```bash
   curl http://127.0.0.1:8000/api/base-info/
   ```

   **or:**
   [http://127.0.0.1:8000/api/base-info/](http://127.0.0.1:8000/api/base-info/)

   Expected response on a fresh database (`200 OK`):
   ```json
   {
     "review_count": 0,
     "average_rating": 0.0,
     "business_profile_count": 0,
     "offer_count": 0
   }
   ```

---

### Optional: Guest Accounts & Demo Data

The following management commands are optional and idempotent (safe to run multiple times):

- **Create or reset guest accounts only** (`customer` and `business` for frontend guest login):
  ```bash
  python manage.py create_guests
  ```
- **Create guest accounts and seed demo data** (sample offers, orders, and a review):
  ```bash
  python manage.py seed_demo_data
  ```
  Expected `GET /api/base-info/` response after seeding (`200 OK`):
  ```json
  {
    "review_count": 1,
    "average_rating": 5.0,
    "business_profile_count": 1,
    "offer_count": 2
  }
  ```

## Usage

### Configuration

All runtime configuration lives in `core/settings.py` and `.env`:

- **`SECRET_KEY`** (`.env`): Required Django secret key. Never commit `.env`.
- **Authentication & Permissions:** DRF defaults to `TokenAuthentication` and `IsAuthenticated`. Authenticated requests must include:
  ```http
  Authorization: Token <your-token>
  ```
- **CORS:** `CORS_ALLOW_ALL_ORIGINS` is enabled while `DEBUG = True` for local frontend integration.
- **Media uploads:** Uploaded profile files (`media/profiles/`) and offer images (`media/offers/`) are served under `/media/` when `DEBUG = True`.

### Django Admin

Create a local superuser to inspect and manage all models at `http://127.0.0.1:8000/admin/`:

```bash
python manage.py createsuperuser
```

### API Endpoints

Base path: `/api/`

| Area | Method & Endpoint | Access | Notes |
| --- | --- | --- | --- |
| **Auth** | `POST /api/registration/` | Public | Registers `customer` or `business` user, returns token |
| | `POST /api/login/` | Public | Authenticates via `username` and `password`, returns token |
| **Profiles** | `GET /api/profile/{pk}/` | Authenticated | Retrieve any user profile |
| | `PATCH /api/profile/{pk}/` | Profile owner | Partial update, supports JSON and `multipart/form-data` (`file`) |
| | `GET /api/profiles/business/` | Authenticated | List all business profiles |
| | `GET /api/profiles/customer/` | Authenticated | List all customer profiles |
| **Offers** | `GET /api/offers/` | Public | Paginated (`page_size=6`); filters: `creator_id`, `min_price`, `max_delivery_time`, `search`, `ordering` (`updated_at`, `min_price`) |
| | `POST /api/offers/` | Business | Requires 3 details (`basic`, `standard`, `premium`) |
| | `GET /api/offers/{id}/` | Authenticated | Retrieve offer with detail links and min metrics |
| | `PATCH /api/offers/{id}/` | Offer owner | Partial update of offer, image (`FormData`), or nested details by `offer_type` |
| | `DELETE /api/offers/{id}/` | Offer owner | Deletes offer (`204 No Content`) |
| | `GET /api/offerdetails/{id}/` | Authenticated | Retrieve single pricing tier |
| **Orders** | `GET /api/orders/` | Authenticated | Lists orders where the user is customer or business |
| | `POST /api/orders/` | Customer | Creates an `in_progress` order snapshot from `offer_detail_id` |
| | `PATCH /api/orders/{id}/` | Order business | Updates `status` (`in_progress`, `completed`, `cancelled`) |
| | `GET /api/order-count/{business_user_id}/` | Authenticated | Count of `in_progress` orders |
| | `GET /api/completed-order-count/{business_user_id}/` | Authenticated | Count of `completed` orders |
| **Reviews** | `GET /api/reviews/` | Authenticated | Filters: `business_user_id`, `reviewer_id`; ordering: `updated_at`, `rating` |
| | `POST /api/reviews/` | Customer | Max 1 review per customer-business pair |
| | `PATCH /api/reviews/{id}/` | Review author | Updates `rating` and `description` |
| | `DELETE /api/reviews/{id}/` | Review author | Deletes review (`204 No Content`) |
| **Base Info** | `GET /api/base-info/` | Public | Aggregated platform counts and rounded average rating |

## Project Structure

```text
Coderr-Backend/
├── core/               # Project settings, root URL routing, ASGI/WSGI
├── auth_app/           # CustomUser model, auth API, guest & demo seed commands
├── profile_app/        # User profile detail/update and role-filtered lists
├── offers_app/         # Offer & OfferDetail models, filters, pagination, API
├── orders_app/         # Order snapshots, status updates, business order counts
├── reviews_app/        # Customer reviews, filtering, ordering, uniqueness rule
├── base_info_app/      # Public platform statistics endpoint
├── manage.py
├── pytest.ini
├── .coveragerc
├── .env.template
└── requirements.txt
```

Each domain app separates its REST layer in an `api/` package (`serializers.py`, `views.py`, `urls.py`, and `permissions.py` where needed) and its test suite in a `tests/` package.

## Tests

Tests are run with `pytest` (`pytest-django` and `pytest-cov`).

Run the full test suite with coverage report:

```bash
pytest
```

Run a single test file without coverage output:

```bash
pytest offers_app/tests/test_offers_list.py --no-cov
```

### Test Configuration

- **`pytest.ini`**: Configures `DJANGO_SETTINGS_MODULE = core.settings`, discovers `test_*.py` files, and enables terminal coverage output (`--cov=. --cov-report=term-missing`) by default.
- **`.coveragerc`**: Excludes migrations, test files, `manage.py`, `core/asgi.py`, `core/wsgi.py`, and `.venv/*` from the coverage report.

## License

This project was created for educational purposes as part of the Developer Akademie Backend curriculum. No separate `LICENSE` file is included in this repository.
