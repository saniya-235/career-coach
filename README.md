# Pathfinder — AI Career Coach

<p align="center">
  <strong>An AI-powered career guidance platform to help users improve their resumes, practise interviews, and get career-related guidance.</strong>
</p>

<p align="center">
  <a href="https://career-coach-sandy.vercel.app"><strong>Live Application</strong></a>
  ·
  <a href="https://career-coach-3pmx.onrender.com"><strong>Backend API</strong></a>
  ·
  <a href="https://career-coach-3pmx.onrender.com/docs"><strong>API Documentation</strong></a>
  ·
  <a href="https://github.com/saniya-235/career-coach"><strong>Source Code</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?logo=react&logoColor=black" alt="React and Vite" />
  <img src="https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/AI-Google%20Gemini-8E75B2" alt="Google Gemini" />
</p>

## Overview

Pathfinder is a full-stack career guidance application built with React and FastAPI. It combines AI-powered tools with user accounts and persistent data to support common career preparation tasks.

**Try the application:** [career-coach-sandy.vercel.app](https://career-coach-sandy.vercel.app)

## Application Screenshots

### Dashboard
The dashboard brings resume reviews, mock interview practice, and career chat together in one place.

![Pathfinder dashboard](docs/images/pathfinder-dashboard.jpg)

### Login
The login page provides account access to the Pathfinder application.

![Pathfinder login page](docs/images/pathfinder-login.jpg)

## Features

- **User authentication:** Registration and login with hashed passwords and JWT-based authentication.
- **AI resume review:** Submit resume content and receive structured feedback.
- **Mock interview coaching:** Practise role-specific interview questions and receive an overall readiness assessment.
- **Career chatbot:** Ask career-related questions in a multi-turn chat with saved conversation history.
- **Dashboard:** View a summary of activity across the application's features.
- **Persistent data:** Store user, resume, interview-session, and chat data in PostgreSQL.

## Tech Stack

| Area | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, React Router, Axios |
| Backend | Python, FastAPI, SQLAlchemy |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| AI integration | Google Gemini (with provider abstraction for Anthropic and OpenAI) |
| Database migrations | Alembic |
| Local development | Docker Compose |

## Architecture

```text
career-coach/
├── frontend/             # React + Vite user interface
│   └── src/
│       ├── api/          # API client
│       ├── components/   # Reusable UI components
│       ├── context/      # Application context
│       └── pages/        # Application pages
├── backend/              # FastAPI application
│   ├── app/
│   │   ├── core/         # Configuration and security
│   │   ├── models/       # Database models
│   │   ├── routers/      # API routes
│   │   └── services/     # Business logic and AI provider
│   └── alembic/          # Database migrations
├── docs/images/          # README screenshots
└── docker-compose.yml    # Local PostgreSQL service
```

## Run Locally

### Prerequisites

- Python 3.10+
- Node.js and npm
- Docker Desktop (for the local PostgreSQL database)

### 1. Clone the repository

```bash
git clone https://github.com/saniya-235/career-coach.git
cd career-coach
```

### 2. Start PostgreSQL

```bash
docker compose up -d
```

### 3. Configure and run the backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

```bash
# Windows PowerShell
.\\venv\\Scripts\\Activate.ps1

# macOS / Linux
source venv/bin/activate
```

Install dependencies and configure environment variables:

```bash
pip install -r requirements.txt
```

Copy `.env.example` to `.env` and set your database URL, a secure secret key, Gemini API key, and frontend origin. Do not commit your real `.env` file or API keys.

Run database migrations and start the API:

```bash
alembic upgrade head
uvicorn app.main:app --reload
```

The local API is available at `http://localhost:8000`; interactive API documentation is at `http://localhost:8000/docs`.

### 4. Configure and run the frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env` and set `VITE_API_URL` to your backend API base URL. For local development, use `http://localhost:8000`.

Start the development server:

```bash
npm run dev
```

The frontend is available at `http://localhost:5173`.

## Environment Variables

### Backend

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `SECRET_KEY` | Secret used for signing authentication tokens |
| `ALGORITHM` | JWT signing algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token lifetime |
| `AI_PROVIDER` | AI provider: `gemini`, `anthropic`, or `openai` |
| `GEMINI_API_KEY` | Google Gemini API key when using Gemini |
| `ANTHROPIC_API_KEY` | Anthropic API key when using Anthropic |
| `OPENAI_API_KEY` | OpenAI API key when using OpenAI |
| `FRONTEND_ORIGIN` | Frontend origin allowed by CORS |

### Frontend

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend API base URL |

For production, configure environment variables in your hosting providers' dashboards. Never put API keys or secrets in frontend variables.

## Deployment

- **Frontend (Vercel):** [Open the live Pathfinder application](https://career-coach-sandy.vercel.app).
- **Backend (Render):** [Open the deployed API](https://career-coach-3pmx.onrender.com).
- **Interactive API documentation:** [Explore the FastAPI docs](https://career-coach-3pmx.onrender.com/docs).

For production, make sure the frontend's `VITE_API_URL` points to the deployed backend and the backend's `FRONTEND_ORIGIN` matches the deployed frontend URL. Run `alembic upgrade head` against the production database as part of deployment.

## Security Notes

- Keep `.env` files and API keys out of version control.
- Use a unique, strong `SECRET_KEY` in production.
- Use a restricted database user and a secure database connection in production.
- Keep AI provider keys on the backend; never expose them in the frontend.

## Future Improvements

- Resume PDF upload and text extraction.
- Automated backend tests for authentication and core API routes.
- Streaming chatbot responses.
- Resume version comparison and progress tracking.

---

Built as a full-stack learning and portfolio project.
