import uuid
from datetime import date, datetime

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
)
from sqlalchemy.dialects.postgresql import ARRAY, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

JOB_STATUSES = ("draft", "priced", "booked", "cancelled", "completed", "confirmed")


class Job(Base):
    __tablename__ = "jobs"
    __table_args__ = (
        CheckConstraint(
            "status IN ('draft','priced','booked','cancelled','completed','confirmed')",
            name="ck_job_status",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    customer_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="draft")

    # Location
    pickup_address: Mapped[str] = mapped_column(Text, nullable=False)
    pickup_lat: Mapped[float | None] = mapped_column(Numeric(10, 7))
    pickup_lng: Mapped[float | None] = mapped_column(Numeric(10, 7))
    pickup_unit: Mapped[str | None] = mapped_column(String(50))

    # Items
    item_categories: Mapped[list[str]] = mapped_column(
        ARRAY(Text), default=list, server_default="{}"
    )
    item_description: Mapped[str | None] = mapped_column(Text)
    estimated_volume_cuyd: Mapped[float | None] = mapped_column(Numeric(5, 2))
    estimated_weight_lbs: Mapped[float | None] = mapped_column(Numeric(7, 1))

    # Access
    has_stairs: Mapped[bool] = mapped_column(Boolean, default=False)
    floor_number: Mapped[int] = mapped_column(Integer, default=1)
    carry_distance_ft: Mapped[int] = mapped_column(Integer, default=0)
    needs_disassembly: Mapped[bool] = mapped_column(Boolean, default=False)

    # Pricing (cents)
    base_labor_charge: Mapped[int | None] = mapped_column(Integer)
    volume_charge: Mapped[int | None] = mapped_column(Integer)
    weight_charge: Mapped[int | None] = mapped_column(Integer)
    distance_charge: Mapped[int | None] = mapped_column(Integer)
    access_surcharge: Mapped[int | None] = mapped_column(Integer)
    platform_fee: Mapped[int | None] = mapped_column(Integer)
    disposal_cost: Mapped[int | None] = mapped_column(Integer)
    customer_price: Mapped[int | None] = mapped_column(Integer)

    # Scheduling
    requested_date: Mapped[date | None] = mapped_column(Date)
    requested_window: Mapped[str | None] = mapped_column(String(20))

    # Timestamps
    priced_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    booked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    cancelled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    photos: Mapped[list["JobPhoto"]] = relationship(
        back_populates="job", cascade="all, delete-orphan"
    )


class JobPhoto(Base):
    __tablename__ = "job_photos"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    job_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False
    )
    photo_type: Mapped[str] = mapped_column(String(20), default="pre_job")
    url: Mapped[str] = mapped_column(Text, nullable=False)
    thumbnail_url: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    job: Mapped["Job"] = relationship(back_populates="photos")
