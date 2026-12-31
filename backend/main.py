from fastapi import FastAPI
from .routers import auth, todos, admin, users, notes, sessions, analytics

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Allow React dev server to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite default URL
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,       # Required to send/receive JWT auth cookies
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/healthy")
def healthy():
    return {"message": "Healthy!"}

app.include_router(auth.router)
app.include_router(todos.router)
app.include_router(admin.router)
app.include_router(users.router)
app.include_router(notes.router)
app.include_router(sessions.router)
app.include_router(analytics.router)