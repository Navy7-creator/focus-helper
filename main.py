from pathlib import Path

from fastapi import FastAPI, Request,status
from .models import Base
from .database import engine
from .routers import auth, todos, admin, users

from fastapi.staticfiles import StaticFiles
from fastapi.responses import RedirectResponse  



from fastapi.middleware.cors import CORSMiddleware
# ... your existing imports (models, database, routers)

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

# ... keep your existing router inclusions (auth, todos, admin, users)

Base.metadata.create_all(bind=engine)



app.mount("/static", StaticFiles(directory=str(Path(__file__).parent / "static")), name="static")

@app.get("/")
def test(request: Request):
    return RedirectResponse(url='/todos/todo-page', status_code=status.HTTP_302_FOUND)

@app.get("/healthy")
def healthy():
    return {"message": "Healthy!"}

app.include_router(auth.router)
app.include_router(todos.router)
app.include_router(admin.router)
app.include_router(users.router)