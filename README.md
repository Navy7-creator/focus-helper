# FocusKeeper workspace

## Configure the backend

Copy `.env.example` to `.env`, then set `DATABASE_URL` to the database you intend
to use and `JWT_SECRET_KEY` to a random secret of at least 32 characters. Keep
`.env` private; it is excluded by `.gitignore`.

Generate a JWT secret with:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Apply schema migrations from `TodoApp/backend` before starting the API:

```powershell
alembic upgrade head
uvicorn backend.main:app --reload
```

The API uses the same `DATABASE_URL` for Alembic and SQLAlchemy. `FocusSessions`
is created by the migration after the planner fields revision.

## Run the frontend

From `TodoApp/frontend`:

```powershell
npm run dev
```

The Vite app defaults to `http://localhost:5173`; the API allows both localhost
and `127.0.0.1` origins on that port.
