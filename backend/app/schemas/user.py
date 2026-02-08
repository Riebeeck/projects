from datetime import datetime

from pydantic import BaseModel


class ProfileResponse(BaseModel):
    id: str
    first_name: str | None = None
    last_name: str | None = None
    phone: str | None = None
    avatar_url: str | None = None
    created_at: datetime

    model_config = {"from_attributes": True}
