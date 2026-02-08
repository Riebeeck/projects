from datetime import date, datetime
from enum import Enum

from pydantic import BaseModel, Field


class ItemCategory(str, Enum):
    furniture = "furniture"
    appliances = "appliances"
    electronics = "electronics"
    yard_waste = "yard_waste"
    construction_debris = "construction_debris"
    mattress = "mattress"
    general_junk = "general_junk"
    tires = "tires"
    other = "other"


class TimeWindow(str, Enum):
    morning = "morning"
    afternoon = "afternoon"
    evening = "evening"


class CreateJobRequest(BaseModel):
    pickup_address: str = Field(min_length=1)
    pickup_lat: float | None = Field(None, ge=-90, le=90)
    pickup_lng: float | None = Field(None, ge=-180, le=180)
    pickup_unit: str | None = Field(None, max_length=50)
    item_categories: list[ItemCategory] = Field(min_length=1)
    item_description: str | None = Field(None, max_length=2000)
    estimated_volume_cuyd: float | None = Field(None, gt=0, le=100)
    estimated_weight_lbs: float | None = Field(None, gt=0, le=10000)
    has_stairs: bool = False
    floor_number: int = Field(1, ge=1, le=50)
    carry_distance_ft: int = Field(0, ge=0, le=1000)
    needs_disassembly: bool = False


class UpdateJobRequest(BaseModel):
    pickup_address: str | None = Field(None, min_length=1)
    pickup_lat: float | None = Field(None, ge=-90, le=90)
    pickup_lng: float | None = Field(None, ge=-180, le=180)
    pickup_unit: str | None = None
    item_categories: list[ItemCategory] | None = None
    item_description: str | None = None
    estimated_volume_cuyd: float | None = Field(None, gt=0, le=100)
    estimated_weight_lbs: float | None = Field(None, gt=0, le=10000)
    has_stairs: bool | None = None
    floor_number: int | None = Field(None, ge=1, le=50)
    carry_distance_ft: int | None = Field(None, ge=0, le=1000)
    needs_disassembly: bool | None = None


class BookJobRequest(BaseModel):
    requested_date: date
    requested_window: TimeWindow
    payment_method_id: str = Field(min_length=1)


class JobPhotoResponse(BaseModel):
    id: str
    job_id: str
    photo_type: str
    url: str
    thumbnail_url: str | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class JobResponse(BaseModel):
    id: str
    customer_id: str
    status: str
    pickup_address: str
    pickup_lat: float | None = None
    pickup_lng: float | None = None
    pickup_unit: str | None = None
    item_categories: list[str]
    item_description: str | None = None
    estimated_volume_cuyd: float | None = None
    estimated_weight_lbs: float | None = None
    has_stairs: bool
    floor_number: int
    carry_distance_ft: int
    needs_disassembly: bool
    base_labor_charge: int | None = None
    volume_charge: int | None = None
    weight_charge: int | None = None
    distance_charge: int | None = None
    access_surcharge: int | None = None
    platform_fee: int | None = None
    disposal_cost: int | None = None
    customer_price: int | None = None
    requested_date: date | None = None
    requested_window: str | None = None
    priced_at: datetime | None = None
    booked_at: datetime | None = None
    completed_at: datetime | None = None
    cancelled_at: datetime | None = None
    created_at: datetime
    updated_at: datetime
    photos: list[JobPhotoResponse] = []

    model_config = {"from_attributes": True}
