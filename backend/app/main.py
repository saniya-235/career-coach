from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import auth, users, resumes, interviews, chat

app = FastAPI(title="AI Career Coach API", version="1.0.0")

allowed_origins = {
    settings.frontend_origin.rstrip("/"),
    "https://career-coach-sandy.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
}

app.add_middleware(
    CORSMiddleware,
    allow_origins=sorted(origin for origin in allowed_origins if origin),
    # Also allow Vercel preview deployments for this frontend.
    allow_origin_regex=r"https://[a-zA-Z0-9-]+\\.vercel\\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    max_age=86400,
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(resumes.router)
app.include_router(interviews.router)
app.include_router(chat.router)


@app.get("/health")
def health_check():
    return {"status": "ok"}
