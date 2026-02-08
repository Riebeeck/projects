from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/haulaway"
    database_url_sync: str = "postgresql://postgres:postgres@localhost:5432/haulaway"

    supabase_url: str = ""
    supabase_anon_key: str = ""
    supabase_service_role_key: str = ""
    supabase_jwt_secret: str = ""

    stripe_secret_key: str = ""
    stripe_publishable_key: str = ""

    admin_api_key: str = ""

    cors_origins: list[str] = ["http://localhost:5173", "http://localhost:8081"]

    # MVP: hardcoded pricing config (cents)
    base_labor_rate: int = 200  # $2/min
    volume_rate: int = 3500  # $35/cu yd
    weight_rate: int = 15  # $0.15/lb
    mileage_rate: int = 150  # $1.50/mile
    stairs_surcharge: int = 2500  # $25/flight
    distance_surcharge: int = 1500  # $15 per 50ft over 50ft
    disassembly_surcharge: int = 4000  # $40 flat
    platform_fee_pct: float = 20.0
    min_job_price: int = 9900  # $99
    fixed_disposal_distance_mi: float = 10.0  # MVP: fixed distance
    disposal_fee_per_cuyd: int = 2000  # $20/cu yd

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
