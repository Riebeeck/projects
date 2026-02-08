import uuid

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.auth import get_current_user_id
from app.api.jobs import _get_job_or_404
from app.database import get_db
from app.models.job import JobPhoto
from app.schemas.job import JobPhotoResponse
from app.services.photo import save_photo

router = APIRouter(prefix="/api/v1/jobs", tags=["photos"])

MAX_PHOTOS_PER_JOB = 10
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB


@router.post("/{job_id}/photos", response_model=JobPhotoResponse, status_code=201)
async def upload_photo(
    job_id: uuid.UUID,
    file: UploadFile,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    job = await _get_job_or_404(job_id, db, user_id)

    if job.status not in ("draft", "priced"):
        raise HTTPException(status_code=400, detail="Can only upload photos to draft/priced jobs")

    if len(job.photos) >= MAX_PHOTOS_PER_JOB:
        raise HTTPException(status_code=400, detail=f"Maximum {MAX_PHOTOS_PER_JOB} photos per job")

    if file.content_type not in ("image/jpeg", "image/png", "image/webp", "image/heic"):
        raise HTTPException(status_code=400, detail="Only JPEG, PNG, WebP, and HEIC images allowed")

    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 10MB)")

    url = await save_photo(contents, file.filename or "photo.jpg", str(job_id))

    photo = JobPhoto(
        job_id=job_id,
        url=url,
        photo_type="pre_job",
    )
    db.add(photo)
    await db.commit()
    await db.refresh(photo)

    return JobPhotoResponse(
        id=str(photo.id),
        job_id=str(photo.job_id),
        photo_type=photo.photo_type,
        url=photo.url,
        thumbnail_url=photo.thumbnail_url,
        created_at=photo.created_at,
    )


@router.delete("/{job_id}/photos/{photo_id}", status_code=204)
async def delete_photo(
    job_id: uuid.UUID,
    photo_id: uuid.UUID,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    job = await _get_job_or_404(job_id, db, user_id)

    if job.status not in ("draft", "priced"):
        raise HTTPException(status_code=400, detail="Can only delete photos from draft/priced jobs")

    photo = next((p for p in job.photos if p.id == photo_id), None)
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")

    await db.delete(photo)
    await db.commit()
