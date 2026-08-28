# PikAI

PikAI is a food-label compliance assistant. Its intended workflow is to use AI only to extract observable information from product label images, then use deterministic application code to validate and decide compliance outcomes.

## Current Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Frontend dependencies reserved for upcoming phases: React Router, TanStack Query, Supabase client
- Backend: FastAPI, Pydantic, pydantic-settings
- Backend dependencies reserved for upcoming phases: google-genai, Supabase
- Planned infrastructure: Supabase PostgreSQL, Supabase Auth, Supabase Storage

## Project Structure

```text
frontend/
  src/        React application source
  public/     Static public assets
  package.json
  vite.config.ts

backend/
  main.py     FastAPI application entry point
  core/       Backend configuration
  routers/    API router package
  schemas/    Pydantic schema package
  services/   Backend service package
  compliance/ Deterministic compliance engine package
```

## Development Status

This repository is in an early foundation stage. The current application contains a minimal React/Vite frontend and a FastAPI `/health` endpoint used to verify frontend-to-backend connectivity. Product features, authentication, Supabase integration, Gemini integration, image upload, and the compliance engine are not implemented yet.

## Local Development

Frontend:

```bash
cd frontend
npm run dev
npm run build
npm run lint
```

Backend:

```bash
cd backend
fastapi dev main.py
```

Configuration examples are provided in `frontend/.env.example` and `backend/.env.example`. Real `.env` files must stay local and must not be committed.
