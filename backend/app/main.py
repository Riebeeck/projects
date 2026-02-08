from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api import admin, jobs, photos, pricing
from app.config import settings
from app.services.photo import ensure_upload_dir

app = FastAPI(
    title="trashdash API",
    version="0.1.0",
    description="Junk removal marketplace API",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(jobs.router)
app.include_router(pricing.router)
app.include_router(photos.router)
app.include_router(admin.router)

# Serve uploaded photos in dev
ensure_upload_dir()
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


@app.get("/health")
async def health():
    return {"status": "ok"}
