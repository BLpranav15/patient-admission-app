# Patient Admission Management App

A web app where hospital staff can manage admitted patients: add, view, search, filter, edit, discharge and delete patients.

Built for the DScribe (Unriddle Technologies) Software Engineer Intern Round 1 task.

## Live Links

| | Link |
|---|---|
| **Live app (frontend)** | https://patient-admission-app-bay.vercel.app |
| **Backend API** | https://patient-admission-app-zkjx.onrender.com |
| **GitHub repo** | https://github.com/BLpranav15/patient-admission-app |

> **Note:** The backend runs on Render's free tier, which sleeps when idle. The first load can take 30 to 60 seconds while it wakes up. After that it is fast.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js (Vite), plain CSS |
| Backend | Python, Django, Django REST Framework |
| Database | PostgreSQL (Neon). Data persists across server restarts |
| Hosting | Vercel (frontend), Render (backend), Neon (database) |

## Features

- Add a patient
- View the list of all patients
- Filter by Ward, Department and Doctor
- Search patients by name
- Edit a patient
- Delete a patient, with a confirmation dialog
- Mark a patient as Discharged
- Responsive design for mobile, tablet and desktop

## Patient Fields

| Field | Details |
|---|---|
| Name | Text |
| Age | Number |
| Gender | Select from list |
| Ward | Select from list |
| Department | Select from list |
| Doctor | Select from list |
| Admission Date | Date |
| Status | Admitted / Discharged |

## Validation

Validation is enforced in **both** the frontend and the backend. The backend rejects invalid data with a clear, field-wise error message (HTTP 400).

| Field | Rule |
|---|---|
| Name | Required, letters only (spaces allowed between words) |
| Age | Required, whole number between 0 and 120 |
| Gender, Ward, Department, Doctor | Required, must be chosen from the list |
| Admission Date | Required, cannot be a future date |

Example backend error:

```json
{
  "name": ["Name must contain letters only."],
  "age": ["Age must be between 0 and 120."]
}
```

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/patients/` | List patients. Supports `?search=`, `?ward=`, `?department=`, `?doctor=` |
| POST | `/api/patients/` | Add a patient |
| GET | `/api/patients/{id}/` | Get one patient |
| PUT / PATCH | `/api/patients/{id}/` | Edit a patient |
| DELETE | `/api/patients/{id}/` | Delete a patient |
| PATCH | `/api/patients/{id}/discharge/` | Mark a patient as Discharged |
| GET | `/api/options/` | Lists for the dropdowns (genders, wards, departments, doctors) |

## Project Structure

```
patient-admission-app/
├── backend/                 Django + DRF API
│   ├── config/              settings, urls, wsgi
│   └── patients/            model, serializer (validation), views, tests
├── frontend/                React app (Vite)
│   └── src/
│       ├── api.js           API client
│       ├── validation.js    frontend validation rules
│       └── components/      form, list, filters, dialogs, toast
└── docs/screenshots/        screenshots used in this README
```

## Run Locally

**Requirements:** Python 3.11+ and Node.js 18+.

### 1. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
copy .env.example .env         # Mac/Linux: cp .env.example .env
python manage.py migrate
python manage.py runserver
```

The API runs at `http://localhost:8000`. By default it uses a local SQLite file. To use PostgreSQL, set `DATABASE_URL` in `backend/.env`.

Run the tests:

```bash
python manage.py test
```

### 2. Frontend

Open a second terminal:

```bash
cd frontend
copy .env.example .env         # Mac/Linux: cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

## Environment Variables

No secrets are committed to this repository. Only `.env.example` files are included.

**Backend (`backend/.env`)**

| Variable | Purpose |
|---|---|
| `DEBUG` | `True` for local development |
| `SECRET_KEY` | Django secret key (required when `DEBUG` is not `True`) |
| `DATABASE_URL` | PostgreSQL connection string. Leave unset to use local SQLite |
| `ALLOWED_HOSTS` | Comma-separated allowed hosts |
| `CORS_ALLOWED_ORIGINS` | Comma-separated frontend origins allowed to call the API |

**Frontend (`frontend/.env`)**

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend API base URL, for example `http://localhost:8000/api` |

## Deployment

- **Database:** Neon (PostgreSQL)
- **Backend:** Render web service. Root directory `backend`, build command `pip install -r requirements.txt && python manage.py collectstatic --no-input && python manage.py migrate`, start command `gunicorn config.wsgi`
- **Frontend:** Vercel. Root directory `frontend`, with `VITE_API_URL` set to the Render API URL

## Screenshots

### Desktop

**Patient list**

![Patient list on desktop](docs/screenshots/desktop-list.png)

**Search and filters**

![Search and filters](docs/screenshots/filters.png)

**Add patient form**

![Add patient form](docs/screenshots/add-form.png)

**Edit patient**

![Edit patient](docs/screenshots/edit-details.png)

**Validation errors**

![Validation errors](docs/screenshots/validation-errors.png)

**Delete confirmation**

![Delete confirmation](docs/screenshots/delete-confirm.png)

### Mobile

<img src="docs/screenshots/mobile-list.jpeg" alt="Patient list on mobile" width="280" />
<img src="docs/screenshots/mobile-form.jpeg" alt="Add patient form on mobile" width="280" />

## Author

**B L Pranav**
GitHub: [BLpranav15](https://github.com/BLpranav15)
