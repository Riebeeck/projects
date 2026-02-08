"""
Photo service — handles upload to local filesystem for dev, Supabase Storage for production.
MVP: local filesystem only.
"""

import os
import uuid
from pathlib import Path

UPLOAD_DIR = Path("uploads/photos")


def ensure_upload_dir() -> None:
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


async def save_photo(file_bytes: bytes, filename: str, job_id: str) -> str:
    """Save photo to local filesystem. Returns the URL path."""
    ensure_upload_dir()
    ext = os.path.splitext(filename)[1] or ".jpg"
    stored_name = f"{job_id}_{uuid.uuid4().hex}{ext}"
    file_path = UPLOAD_DIR / stored_name
    file_path.write_bytes(file_bytes)
    return f"/uploads/photos/{stored_name}"
