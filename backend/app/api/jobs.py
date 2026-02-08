import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.auth import get_current_user_id
from app.database import get_db
from app.models.job import Job
from app.schemas.job import (
    BookJobRequest,
    CreateJobRequest,
    JobResponse,
    UpdateJobRequest,
)
from app.services.job_state import InvalidTransitionError, validate_transition

router = APIRouter(prefix="/api/v1/jobs", tags=["jobs"])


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


async def _get_job_or_404(
    job_id: uuid.UUID, db: AsyncSession, user_id: uuid.UUID | None = None
) -> Job:
    stmt = (
        select(Job)
        .options(selectinload(Job.photos))
        .where(Job.id == job_id)
    )
    if user_id:
        stmt = stmt.where(Job.customer_id == user_id)
    result = await db.execute(stmt)
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.post("", response_model=JobResponse, status_code=201)
async def create_job(
    body: CreateJobRequest,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    job = Job(
        customer_id=user_id,
        pickup_address=body.pickup_address,
        pickup_lat=body.pickup_lat,
        pickup_lng=body.pickup_lng,
        pickup_unit=body.pickup_unit,
        item_categories=[c.value for c in body.item_categories],
        item_description=body.item_description,
        estimated_volume_cuyd=body.estimated_volume_cuyd,
        estimated_weight_lbs=body.estimated_weight_lbs,
        has_stairs=body.has_stairs,
        floor_number=body.floor_number,
        carry_distance_ft=body.carry_distance_ft,
        needs_disassembly=body.needs_disassembly,
    )
    db.add(job)
    await db.commit()
    await db.refresh(job)
    return _job_to_response(job)


@router.get("", response_model=list[JobResponse])
async def list_jobs(
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Job)
        .where(Job.customer_id == user_id)
        .order_by(Job.created_at.desc())
    )
    result = await db.execute(stmt)
    jobs = result.scalars().all()
    return [_job_to_response(j) for j in jobs]


@router.get("/{job_id}", response_model=JobResponse)
async def get_job(
    job_id: uuid.UUID,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    job = await _get_job_or_404(job_id, db, user_id)
    return _job_to_response(job)


@router.patch("/{job_id}", response_model=JobResponse)
async def update_job(
    job_id: uuid.UUID,
    body: UpdateJobRequest,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    job = await _get_job_or_404(job_id, db, user_id)
    if job.status != "draft":
        raise HTTPException(status_code=400, detail="Can only update draft jobs")

    update_data = body.model_dump(exclude_unset=True)
    if "item_categories" in update_data and update_data["item_categories"] is not None:
        update_data["item_categories"] = [c.value for c in update_data["item_categories"]]

    for key, value in update_data.items():
        setattr(job, key, value)

    await db.commit()
    await db.refresh(job)
    return _job_to_response(job)


@router.delete("/{job_id}", status_code=204)
async def cancel_job(
    job_id: uuid.UUID,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    job = await _get_job_or_404(job_id, db, user_id)
    try:
        validate_transition(job.status, "cancelled")
    except InvalidTransitionError:
        raise HTTPException(
            status_code=400, detail=f"Cannot cancel job in '{job.status}' status"
        )

    job.status = "cancelled"
    job.cancelled_at = datetime.now(timezone.utc)
    await db.commit()


@router.post("/{job_id}/book", response_model=JobResponse)
async def book_job(
    job_id: uuid.UUID,
    body: BookJobRequest,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    job = await _get_job_or_404(job_id, db, user_id)
    try:
        validate_transition(job.status, "booked")
    except InvalidTransitionError:
        raise HTTPException(
            status_code=400, detail=f"Cannot book job in '{job.status}' status"
        )

    if job.customer_price is None:
        raise HTTPException(status_code=400, detail="Job must be priced before booking")

    # MVP: skip actual Stripe charge, just record intent
    # In production, create Stripe PaymentIntent here
    job.status = "booked"
    job.requested_date = body.requested_date
    job.requested_window = body.requested_window.value
    job.booked_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(job)
    return _job_to_response(job)
