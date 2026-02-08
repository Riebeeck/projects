from pydantic import BaseModel


class PriceBreakdown(BaseModel):
    base_labor_charge: int
    volume_charge: int
    weight_charge: int
    distance_charge: int
    access_surcharge: int
    platform_fee: int
    disposal_cost: int
    customer_price: int
    labor_time_min: int
