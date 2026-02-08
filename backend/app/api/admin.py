import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.config import settings
from app.database import get_db
from app.models.job import Job
from app.schemas.job import JobResponse
from app.services.job_state import InvalidTransitionError, validate_transition

router = APIRouter(prefix="/api/v1/admin", tags=["admin"])


async def verify_admin_key(x_admin_key: str = Header(...)) -> str:
    if not settings.admin_api_key or x_admin_key != settings.admin_api_key:
        raise HTTPException(status_code=403, detail="Invalid admin key")
    return x_admin_key


def _job_to_response(job: Job) -> JobResponse:
    return JobResponse(
        id=str(job.id),
        customer_id=str(job.customer_id),
        status=job.status,
        pickup_address=job.pickup_address,
        pickup_lat=float(job.pickup_lat) if job.pickup_lat is not None else None,
        pickup_lng=float(job.pickup_lng) if job.pickup_lng is not None else None,
        pickup_unit=job.pickup_unit,
        item_categories=job.item_categories or [],
        item_description=job.item_description,
        estimated_volume_cuyd=(
            float(job.estimated_volume_cuyd)
            if job.estimated_volume_cuyd is not None
            else None
        ),
        estimated_weight_lbs=(
            float(job.estimated_weight_lbs)
            if job.estimated_weight_lbs is not None
            else None
        ),
        has_stairs=job.has_stairs,
        floor_number=job.floor_number,
        carry_distance_ft=job.carry_distance_ft,
        needs_disassembly=job.needs_disassembly,
        base_labor_charge=job.base_labor_charge,
        volume_charge=job.volume_charge,
        weight_charge=job.weight_charge,
        distance_charge=job.distance_charge,
        access_surcharge=job.access_surcharge,
        platform_fee=job.platform_fee,
        disposal_cost=job.disposal_cost,
        customer_price=job.customer_price,
        requested_date=job.requested_date,
        requested_window=job.requested_window,
        priced_at=job.priced_at,
        booked_at=job.booked_at,
        completed_at=job.completed_at,
        cancelled_at=job.cancelled_at,
        created_at=job.created_at,
        updated_at=job.updated_at,
        photos=[],
    )


@router.get("/jobs", response_model=list[JobResponse])
async def admin_list_jobs(
    _: str = Depends(verify_admin_key),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Job)
        .options(selectinload(Job.photos))
        .order_by(Job.created_at.desc())
    )
    result = await db.execute(stmt)
    jobs = result.scalars().all()
    return [_job_to_response(j) for j in jobs]


@router.get("/jobs/stats")
async def admin_job_stats(
    _: str = Depends(verify_admin_key),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Job.status, func.count()).group_by(Job.status)
    result = await db.execute(stmt)
    counts = {row[0]: row[1] for row in result.all()}
    return {"counts": counts, "total": sum(counts.values())}


@router.post("/jobs/{job_id}/complete", response_model=JobResponse)
async def admin_complete_job(
    job_id: uuid.UUID,
    _: str = Depends(verify_admin_key),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Job).where(Job.id == job_id)
    result = await db.execute(stmt)
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    try:
        validate_transition(job.status, "completed")
    except InvalidTransitionError:
        raise HTTPException(
            status_code=400, detail=f"Cannot complete job in '{job.status}' status"
        )

    job.status = "completed"
    job.completed_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(job)
    return _job_to_response(job)


@router.post("/jobs/{job_id}/confirm", response_model=JobResponse)
async def admin_confirm_job(
    job_id: uuid.UUID,
    _: str = Depends(verify_admin_key),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Job).where(Job.id == job_id)
    result = await db.execute(stmt)
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    try:
        validate_transition(job.status, "confirmed")
    except InvalidTransitionError:
        raise HTTPException(
            status_code=400, detail=f"Cannot confirm job in '{job.status}' status"
        )

    job.status = "confirmed"
    await db.commit()
    await db.refresh(job)
    return _job_to_response(job)
