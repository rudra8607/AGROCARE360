# AgroCare360 (Group1)

AgroCare360 is an AI-assisted agricultural web app that provides localized weather and soil insights, APMC mandi prices, training resources, and basic user authentication.

This monorepo contains a Django backend (MongoDB via Djongo) and a React frontend (Create React App + Bootstrap).

## Tech Stack
- Backend: Django 3.1, Djongo (MongoDB), requests, BeautifulSoup
- Database: MongoDB (Docker Compose provided)
- Frontend: React, react-router-dom, Bootstrap, React-Bootstrap, Axios

## Folder Structure
- `backend/agrocare360/` — Django project and app (`core`)
- `database/` — Docker Compose for MongoDB and Mongo Express
- `frontend/myapp/` — React app (Create React App)

## Prerequisites
- Python 3.9+ (recommended for Djongo compatibility)
- Node.js 18+ and npm
- Docker Desktop (to run MongoDB via Docker Compose)

## Quick Start
1) Start MongoDB via Docker Compose
```bash
cd database
# Start MongoDB and Mongo Express
docker compose up -d
# MongoDB URI (root): mongodb://admin:password123@localhost:27017/ (authSource=admin)
# Mongo Express UI: http://localhost:8081 (admin/password123)
```

This repo includes an init script that also creates an application user:
- Username: `agro_app`
- Password: `agro_app_pass`
- Database: `agrocare360_db`

2) Backend: create venv, install requirements, run server
```bash
cd backend
python -m venv .venv
# Windows PowerShell
. .venv/Scripts/Activate.ps1
# macOS/Linux
# source .venv/bin/activate

pip install --upgrade pip
pip install -r requirements.txt

# Apply migrations (Djongo will create collections in MongoDB)
python agrocare360/manage.py migrate

# Run development server
python agrocare360/manage.py runserver 0.0.0.0:8000
```

3) Frontend: install dependencies, start dev server
```bash
cd frontend/myapp
npm install
npm start
# App runs at http://localhost:3000
```

## Configuration
- CORS: Enabled for all origins in Django settings for local development.
- OpenWeather API Key: A demo key is hard-coded in the backend for weather/forecast. You may replace it in `backend/agrocare360/agrocare360/settings.py` and `core/views.py`.
- MongoDB Connection: By default, Djongo uses the simple configuration:
```python
DATABASES = {
    'default': {
        'ENGINE': 'djongo',
        'NAME': 'agrocare360_db',
    }
}
```
If your MongoDB has authentication enabled (default in this compose), update to use the created application user:
```python
DATABASES = {
    'default': {
        'ENGINE': 'djongo',
        'NAME': 'agrocare360_db',
        'CLIENT': {
            'host': 'mongodb://agro_app:agro_app_pass@localhost:27017/agrocare360_db?authSource=agrocare360_db'
        }
    }
}
```

## Frontend Features
- Responsive Bootstrap-only light theme
- Home page sections: Hero, Features, Location-based Insights (Weather, Soil, Location), Quick Links, Stats, Testimonials, Newsletter
- Auth pages: `Login` and `Register` (uses backend endpoints)
- Navigation with `react-router-dom`

## Backend Endpoints (dev)
Base URL: `http://localhost:8000/core/`

- `sample/` — health check
- `get-weather/?lat=..&lon=..` — current weather (OpenWeather)
- `get-soil/?lat=..&lon=..` — soil pH / basic soil properties (SoilGrids)
- `forecast/?lat=..&lon=..` — extended forecast with simple agri insights
- `get-apmc-rates/` — APMC prices (Ahmedabad source)
- `get-trainings/` — NAARM trainings (scraped; includes fallback sample data)

Auth
- `auth/register/` — POST `{ username, email, password }`
- `auth/login/` — POST `{ username, password }`
- `auth/logout/` — POST empty body

Example (PowerShell / bash):
```bash
# Register
curl -X POST http://localhost:8000/core/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{"username":"farmer1","email":"farmer1@example.com","password":"pass1234"}'

# Login
curl -X POST http://localhost:8000/core/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"farmer1","password":"pass1234"}'

# Logout
curl -X POST http://localhost:8000/core/auth/logout/
```

## Running Everything Together (Summary)
- Terminal 1
```bash
cd database
docker compose up -d
```
- Terminal 2
```bash
cd backend
. .venv/Scripts/Activate.ps1  # Windows PowerShell
pip install -r requirements.txt
python agrocare360/manage.py migrate
python agrocare360/manage.py runserver 0.0.0.0:8000
```
- Terminal 3
```bash
cd frontend/myapp
npm install
npm start
```

Open `http://localhost:3000`, Register or Login, and allow location access on the Home page to load local insights.

## Troubleshooting
- MongoDB auth errors: Ensure Docker containers are running and update the Django `CLIENT.host` connection string (see Configuration).
- CORS errors: Backend should have `CORS_ALLOW_ALL_ORIGINS = True`. Restart the backend after changes.
- Weather/Soil not loading: Allow location permission in the browser; check backend logs for API rate limits.
- Navbar toggler not working: Ensure `bootstrap/dist/js/bootstrap.bundle.min.js` is imported in `frontend/myapp/src/index.js`.

## Development Notes
- Django admin available at `http://localhost:8000/admin/` after creating a superuser.
- For production, configure environment variables and secure secrets (e.g., use `python-decouple`).
- The project uses local session-based login on the backend and stores user info in `localStorage` on the frontend.

---

Happy farming with AgroCare360!
