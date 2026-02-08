import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.auth import get_current_user_id
from app.api.jobs import _get_job_or_404
from app.database import get_db
from app.schemas.price import PriceBreakdown
from app.services.job_state import InvalidTransitionError, validate_transition
from app.services.pricing import PricingInput, calculate_price

router = APIRouter(prefix="/api/v1/jobs", tags=["pricing"])


@router.post("/{job_id}/price", response_model=PriceBreakdown)
async def price_job(
    job_id: uuid.UUID,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    job = await _get_job_or_404(job_id, db, user_id)

    # Allow re-pricing drafts; also allow pricing already-priced jobs
    if job.status not in ("draft", "priced"):
        raise HTTPException(
            status_code=400, detail=f"Cannot price job in '{job.status}' status"
        )

    if not job.estimated_volume_cuyd or not job.estimated_weight_lbs:
        raise HTTPException(
            status_code=400,
            detail="Job must have estimated_volume_cuyd and estimated_weight_lbs to calculate price",
        )

    inp = PricingInput(
        estimated_volume_cuyd=float(job.estimated_volume_cuyd),
        estimated_weight_lbs=float(job.estimated_weight_lbs),
        has_stairs=job.has_stairs,
        floor_number=job.floor_number,
        carry_distance_ft=job.carry_distance_ft,
        needs_disassembly=job.needs_disassembly,
    )

    result = calculate_price(inp)

    # Update job with pricing
    job.base_labor_charge = result.base_labor_charge
    job.volume_charge = result.volume_charge
    job.weight_charge = result.weight_charge
    job.distance_charge = result.distance_charge
    job.access_surcharge = result.access_surcharge
    job.platform_fee = result.platform_fee
    job.disposal_cost = result.disposal_cost
    job.customer_price = result.customer_price

    if job.status == "draft":
        try:
            validate_transition(job.status, "priced")
        except InvalidTransitionError:
            raise HTTPException(status_code=400, detail="Cannot transition to priced")
        job.status = "priced"
        job.priced_at = datetime.now(timezone.utc)

    await db.commit()

    return PriceBreakdown(
        base_labor_charge=result.base_labor_charge,
        volume_charge=result.volume_charge,
        weight_charge=result.weight_charge,
        distance_charge=result.distance_charge,
        access_surcharge=result.access_surcharge,
        platform_fee=result.platform_fee,
        disposal_cost=result.disposal_cost,
        customer_price=result.customer_price,
        labor_time_min=result.labor_time_min,
    )
