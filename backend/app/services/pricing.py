"""
Pricing engine — deterministic, pure-function pricing.

Ported from haulway/junk-removal-marketplace-design.md Section 5.1.
All monetary values are in cents.
"""

from dataclasses import dataclass

from app.config import settings


@dataclass
class PricingInput:
    estimated_volume_cuyd: float
    estimated_weight_lbs: float
    has_stairs: bool
    floor_number: int
    carry_distance_ft: int
    needs_disassembly: bool


@dataclass
class PriceResult:
    base_labor_charge: int
    volume_charge: int
    weight_charge: int
    distance_charge: int
    access_surcharge: int
    platform_fee: int
    disposal_cost: int
    customer_price: int
    labor_time_min: int


def estimate_labor_time(inp: PricingInput) -> int:
    """Deterministic labor time estimate in minutes."""
    base_time = 15  # minimum 15 min
    volume_time = inp.estimated_volume_cuyd * 10  # ~10 min per cu yd
    weight_bonus = max(0, (inp.estimated_weight_lbs - 200) * 0.05)
    stairs_time = (inp.floor_number - 1) * 5 if inp.has_stairs else 0
    disassembly_time = 15 if inp.needs_disassembly else 0
    return round(base_time + volume_time + weight_bonus + stairs_time + disassembly_time)


def calculate_price(inp: PricingInput) -> PriceResult:
    """Calculate job price. Pure function, no I/O."""
    labor_time_min = estimate_labor_time(inp)
    base_labor = settings.base_labor_rate * labor_time_min

    volume_charge = round(inp.estimated_volume_cuyd * settings.volume_rate)
    weight_charge = round(inp.estimated_weight_lbs * settings.weight_rate)

    # MVP: fixed disposal distance
    distance_charge = round(settings.fixed_disposal_distance_mi * settings.mileage_rate)

    # Disposal cost
    disposal_cost = round(inp.estimated_volume_cuyd * settings.disposal_fee_per_cuyd)

    # Access surcharges
    access_surcharge = 0
    if inp.has_stairs:
        access_surcharge += (inp.floor_number - 1) * settings.stairs_surcharge
    if inp.carry_distance_ft > 50:
        access_surcharge += ((inp.carry_distance_ft - 50) // 50) * settings.distance_surcharge
    if inp.needs_disassembly:
        access_surcharge += settings.disassembly_surcharge

    # Subtotal
    subtotal = base_labor + volume_charge + weight_charge + distance_charge + access_surcharge

    # Platform fee
    platform_fee = round(subtotal * (settings.platform_fee_pct / 100))

    # Customer price
    customer_price = subtotal + platform_fee + disposal_cost
    customer_price = max(customer_price, settings.min_job_price)

    return PriceResult(
        base_labor_charge=base_labor,
        volume_charge=volume_charge,
        weight_charge=weight_charge,
        distance_charge=distance_charge,
        access_surcharge=access_surcharge,
        platform_fee=platform_fee,
        disposal_cost=disposal_cost,
        customer_price=customer_price,
        labor_time_min=labor_time_min,
    )
